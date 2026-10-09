import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { execa } from 'execa';
import pc from 'picocolors';
import { ReverseProxyServer, type ProjectRegistration } from '../core/proxy.js';
import { ensureSystemHostsEntry, syncHostsBlock } from '../core/hosts.js';
import { flushDnsCache } from '../core/dns.js';
import { freePortIfOccupied } from '../core/port-killer.js';
import { registerProjectInGlobalRegistry } from '../core/registry.js';
import type { HostmagicConfig } from '../types.js';

export interface StartCommandOptions {
  port?: string | number;
  oauthPort?: string | number;
  open?: boolean;
  showProjectLogs?: boolean;
}

export async function openBrowser(url: string): Promise<void> {
  try {
    if (process.platform === 'win32') {
      const child = execa('cmd', ['/c', 'start', '', url], {
        detached: true,
        stdio: 'ignore',
        cleanup: false,
      });
      child.unref();
    } else if (process.platform === 'darwin') {
      const child = execa('open', [url], {
        detached: true,
        stdio: 'ignore',
        cleanup: false,
      });
      child.unref();
    } else {
      const child = execa('xdg-open', [url], {
        detached: true,
        stdio: 'ignore',
        cleanup: false,
      });
      child.unref();
    }
  } catch {
    // Non-fatal if browser cannot be launched
  }
}

function stripAnsi(str: string): string {
  return str.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
}

function getVisualWidth(str: string): number {
  const clean = stripAnsi(str);
  let width = 0;
  for (const char of clean) {
    const code = char.codePointAt(0);
    if (!code) continue;
    if (code === 0x200D || (code >= 0xFE00 && code <= 0xFE0F)) {
      continue;
    }
    if (
      code === 0x26A1 || // ⚡
      code === 0x2728 || // ✨
      (code >= 0x1F300 && code <= 0x1FAFF) ||
      (code >= 0x2600 && code <= 0x27BF) ||
      (code >= 0x1100 && code <= 0x115F) ||
      (code >= 0x2E80 && code <= 0xA4CF && code !== 0x303F) ||
      (code >= 0xAC00 && code <= 0xD7A3) ||
      (code >= 0xF900 && code <= 0xFAFF) ||
      (code >= 0xFE10 && code <= 0xFE19) ||
      (code >= 0xFE30 && code <= 0xFE6F) ||
      (code >= 0xFF00 && code <= 0xFF60) ||
      (code >= 0xFFE0 && code <= 0xFFE6)
    ) {
      width += 2;
    } else {
      width += 1;
    }
  }
  return width;
}

function printStartBanner(
  port: number,
  oauthPort?: number,
  project?: ProjectRegistration,
  autoStarted?: string[]
): void {
  const sections: string[][] = [];

  // Title
  sections.push([`  ✨ Hostmagic Gateway & Settings Server`]);

  // URLs
  const urlSection: string[] = [];
  const settingsUrl = port === 80 ? 'http://hostmagic.settings' : `http://hostmagic.settings:${port}`;
  urlSection.push(`  • ${pc.cyan('[SETTINGS]')} ${pc.bold('hostmagic.settings')}: ${pc.underline(pc.green(settingsUrl))}`);

  if (oauthPort) {
    const oauthUrl = `http://localhost:${oauthPort}`;
    urlSection.push(`  • ${pc.blue('[OAUTH]   ')} ${pc.bold(`localhost:${oauthPort}`)}: ${pc.underline(pc.green(oauthUrl))} ${pc.dim('(OAuth Bridge)')}`);
  }

  const localUrl = port === 80 ? 'http://localhost' : `http://localhost:${port}`;
  urlSection.push(`  • ${pc.yellow('[GATEWAY] ')} ${pc.bold(`localhost:${port}`)}: ${pc.underline(pc.green(localUrl))} ${pc.dim('(Reverse Proxy)')}`);
  sections.push(urlSection);

  // Preloaded project
  if (project && project.routes.length > 0) {
    const projectSection: string[] = [];
    projectSection.push(`  📦 Preloaded Project: ${pc.cyan(project.name)}`);
    for (const route of project.routes) {
      const routeUrl = port === 80 ? `http://${route.domain}` : `http://${route.domain}:${port}`;
      projectSection.push(`    ↳ ${pc.bold(route.serviceName || route.domain)}: ${pc.underline(pc.green(routeUrl))}`);
    }
    sections.push(projectSection);
  }

  // Auto-started projects
  if (autoStarted && autoStarted.length > 0) {
    sections.push([`  ⚡ Auto-started Projects: ${pc.cyan(autoStarted.join(', '))}`]);
  }

  // Footer instructions
  sections.push([
    pc.dim('  ⚡ Central Gateway active (listening for multi-project traffic)'),
    pc.dim('  Ready to route any project started with `hm dev`.'),
    pc.dim('  Press ESC or Ctrl+C at any time to gracefully stop the server.'),
  ]);

  // Compute maximum visual width dynamically
  const allLines = sections.flat();
  const maxContentWidth = Math.max(...allLines.map((l) => getVisualWidth(l)), 68);
  const boxWidth = maxContentWidth + 2;
  const line = '─'.repeat(boxWidth);

  console.log(pc.magenta(`\n┌${line}┐`));
  sections.forEach((section, index) => {
    if (index > 0) {
      console.log(pc.magenta(`├${line}┤`));
    }
    for (const item of section) {
      const vWidth = getVisualWidth(item);
      const pad = Math.max(0, boxWidth - vWidth);
      console.log(pc.magenta('│') + item + ' '.repeat(pad) + pc.magenta('│'));
    }
  });
  console.log(pc.magenta(`└${line}┘\n`));
}


export async function startCommand(options?: StartCommandOptions): Promise<void> {
  const port = options?.port ? parseInt(String(options.port), 10) || 80 : 80;
  const oauthPort = options?.oauthPort ? parseInt(String(options.oauthPort), 10) || 3000 : 3000;

  // 1. Ensure hostmagic.settings is registered in system hosts and flush DNS cache
  try {
    await ensureSystemHostsEntry();
    await flushDnsCache();
  } catch {
    // Non-fatal if elevated permissions not granted immediately
  }

  // 2. Check if a Hostmagic Gateway is already running on the requested port
  const isGatewayActive = await ReverseProxyServer.isGatewayRunning(port);

  if (isGatewayActive) {
    const rootDir = process.cwd();
    const configPath = path.join(rootDir, '.hostmagic.json');
    let registeredProjectName: string | undefined;

    if (existsSync(configPath)) {
      try {
        const raw = await fs.readFile(configPath, 'utf-8');
        const config: HostmagicConfig = JSON.parse(raw);
        if (config.services && config.services.length > 0) {
          const proxyRoutes = config.services
            .filter((s) => !!s.port)
            .map((s) => ({
              domain: s.domain,
              targetPort: s.port!,
              serviceName: s.name,
              type: s.type,
            }));
          const frontendRuntime = config.services.find((s) => s.type === 'frontend');
          await ReverseProxyServer.registerWithGateway(port, {
            name: config.name,
            routes: proxyRoutes,
            frontendPort: frontendRuntime?.port,
          });
          registeredProjectName = config.name;
          await registerProjectInGlobalRegistry(config, rootDir).catch(() => {});
          try {
            await syncHostsBlock(config.name, proxyRoutes.map((r) => r.domain));
          } catch {}
        }
      } catch {}
    }

    console.log(pc.green(`\n✨ Hostmagic Gateway is already active and running on port ${port}.`));
    if (registeredProjectName) {
      console.log(pc.cyan(`  ✔ Synchronized active routes for [${registeredProjectName}].`));
    }

    // Auto-start any stopped projects configured for autostart
    try {
      const projRes = await fetch(`http://127.0.0.1:${port}/__hostmagic/api/projects`);
      if (projRes.ok) {
        const { projects } = (await projRes.json()) as any;
        const toStart = (projects || []).filter((p: any) => p.autostart && p.status !== 'running');
        for (const p of toStart) {
          await fetch(`http://127.0.0.1:${port}/__hostmagic/api/projects/start`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: p.name, path: p.path }),
          });
        }
      }
    } catch {}

    const settingsUrl = port === 80 ? 'http://hostmagic.settings' : `http://hostmagic.settings:${port}`;
    console.log(
      pc.bold(
        pc.green(`  ✔ Settings dashboard: ${pc.underline(pc.cyan(settingsUrl))}\n`)
      )
    );

    if (options?.open) {
      await openBrowser(settingsUrl);
    }
    return;
  }

  // 3. Ensure port 80 and OAuth port 3000 are available or offer to free them
  const portOk = await freePortIfOccupied(port, 'Hostmagic Gateway / Reverse Proxy', true);
  if (!portOk) {
    console.error(pc.red(`\nAborted: Port ${port} is required for Hostmagic Gateway.`));
    process.exit(1);
  }

  if (oauthPort && oauthPort !== port) {
    await freePortIfOccupied(oauthPort, 'OAuth Callback Bridge', true);
  }

  // 4. Check if current directory has a project config to preload
  const rootDir = process.cwd();
  const configPath = path.join(rootDir, '.hostmagic.json');
  let initialProject: ProjectRegistration | undefined;

  if (existsSync(configPath)) {
    try {
      const raw = await fs.readFile(configPath, 'utf-8');
      const config: HostmagicConfig = JSON.parse(raw);
      if (config.services && config.services.length > 0) {
        const proxyRoutes = config.services
          .filter((s) => !!s.port)
          .map((s) => ({
            domain: s.domain,
            targetPort: s.port!,
            serviceName: s.name,
            type: s.type,
          }));
        const frontendRuntime = config.services.find((s) => s.type === 'frontend');
        initialProject = {
          name: config.name,
          routes: proxyRoutes,
          frontendPort: frontendRuntime?.port,
        };
        await registerProjectInGlobalRegistry(config, rootDir).catch(() => {});
        try {
          await syncHostsBlock(config.name, proxyRoutes.map((r) => r.domain));
        } catch {}
      }
    } catch {}
  }

  // 5. Initialize and start the ReverseProxyServer
  const proxyServer = new ReverseProxyServer(initialProject, {
    showProjectLogs: options?.showProjectLogs,
  });
  try {
    await proxyServer.start(port, oauthPort);
  } catch (err: any) {
    console.error(
      pc.red(`\n❌ Failed to start Hostmagic Gateway on port ${port}: ${err.message}`)
    );
    process.exit(1);
  }

  // 6. Auto-start marked projects
  const autoStarted = await proxyServer.autoStartProjects();

  // 7. Print status banner
  printStartBanner(port, oauthPort, initialProject, autoStarted);

  const settingsUrl = port === 80 ? 'http://hostmagic.settings' : `http://hostmagic.settings:${port}`;
  if (options?.open) {
    await openBrowser(settingsUrl);
  }

  // 7. Setup graceful termination handlers
  let isShuttingDown = false;
  const stopServer = async (signal?: string) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    if (process.stdin.isTTY) {
      try {
        process.stdin.setRawMode(false);
        process.stdin.pause();
      } catch {}
    }

    console.log(`\n\n${pc.yellow(`🛑 Received ${signal || 'stop signal'}, stopping Hostmagic Gateway...`)}`);
    await proxyServer.stop();
    console.log(pc.green('✔ Hostmagic Gateway stopped gracefully.\n'));
    process.exit(0);
  };

  process.on('SIGINT', () => stopServer('SIGINT'));
  process.on('SIGTERM', () => stopServer('SIGTERM'));
  process.on('SIGHUP', () => stopServer('SIGHUP'));

  if (process.stdin.isTTY) {
    readline.emitKeypressEvents(process.stdin);
    try {
      process.stdin.setRawMode(true);
      process.stdin.resume();

      process.stdin.on('keypress', (_str, key) => {
        if (key.name === 'escape') {
          stopServer('ESC');
        } else if (key.ctrl && key.name === 'c') {
          stopServer('SIGINT');
        }
      });
    } catch {}
  }

  // Keep server running indefinitely until terminated
  await new Promise<void>(() => {});
}
