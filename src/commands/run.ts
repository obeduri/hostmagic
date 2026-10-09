import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import pc from 'picocolors';
import { allocateUniquePorts } from '../core/port.js';
import { ProcessManager } from '../core/process-manager.js';
import { ReverseProxyServer } from '../core/proxy.js';
import { ensureSystemHostsEntry } from '../core/hosts.js';
import { registerProjectInGlobalRegistry } from '../core/registry.js';
import {
  freePortIfOccupied,
  checkAndCleanNextLock,
  detectPreferredPort,
} from '../core/port-killer.js';
import type { HostmagicConfig, ServiceRuntimeInfo } from '../types.js';

export async function runCommand(): Promise<void> {
  const rootDir = process.cwd();
  const configPath = path.join(rootDir, '.hostmagic.json');

  if (!existsSync(configPath)) {
    console.error(
      pc.red(
        'Error: .hostmagic.json not found in current directory. Run `hostmagic init` first.'
      )
    );
    process.exit(1);
  }

  let config: HostmagicConfig;
  try {
    const raw = await fs.readFile(configPath, 'utf-8');
    config = JSON.parse(raw);
  } catch (err: any) {
    console.error(pc.red(`Error reading .hostmagic.json: ${err.message}`));
    process.exit(1);
  }

  if (!config.services || config.services.length === 0) {
    console.error(pc.red('No services configured in .hostmagic.json.'));
    process.exit(1);
  }

  // Register in central Hostmagic project registry
  await registerProjectInGlobalRegistry(config, rootDir).catch(() => {});

  // Ensure hostmagic.settings is registered in system hosts file
  try {
    await ensureSystemHostsEntry();
  } catch {
    // Non-fatal if permissions not yet elevated
  }

  // Ensure every service has a persistent dedicated random port (never standard 3000/3001)
  let configNeedsSave = false;
  const invalidServices = config.services.filter(
    (s) => !s.port || s.port === 3000 || s.port === 3001 || s.port === 5173
  );
  if (invalidServices.length > 0) {
    const existingPorts = new Set(
      config.services
        .map((s) => s.port)
        .filter((p): p is number => !!p && p !== 3000 && p !== 3001 && p !== 5173)
    );
    for (const s of invalidServices) {
      const [newPort] = await allocateUniquePorts(1, Array.from(existingPorts));
      s.port = newPort;
      existingPorts.add(s.port);
      configNeedsSave = true;
    }
    if (configNeedsSave) {
      await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
      console.log(pc.green(`✨ Migrated services to dedicated random ports in .hostmagic.json.`));
    }
  }

  console.log(pc.cyan(`\n🪄 Configuring clean .${config.tld || 'test'} domains for ${config.name}...`));

  // Check if an existing Hostmagic Gateway is already running on port 80
  const isGatewayActive = await ReverseProxyServer.isGatewayRunning(80);

  if (!isGatewayActive) {
    // Ensure port 80 (Reverse Proxy) is available or offer to kill foreign occupant
    const port80Ok = await freePortIfOccupied(80, 'Reverse Proxy');
    if (!port80Ok) {
      console.error(pc.red('\nAborted: Port 80 is required for Hostmagic Reverse Proxy.'));
      process.exit(1);
    }
    // Also ensure port 3000 is free for localhost:3000 OAuth callback bridge
    await freePortIfOccupied(3000, 'OAuth Callback Bridge');
  }

  // Ensure each service port is free, and clean any Next.js locks
  for (const s of config.services) {
    const serviceDir = path.join(rootDir, s.path);
    // 1. Clear any Next.js dev server lock/process
    await checkAndCleanNextLock(serviceDir, true);

    // 2. Free assigned port if occupied
    if (s.port) {
      await freePortIfOccupied(s.port, s.name, true);
    }
  }

  // 1. Use the dedicated ports assigned to each service
  const ports = config.services.map((s) => s.port!);

  // 2. Identify frontend and backend services for cross URLs (no ports in URLs)
  const frontendService = config.services.find((s) => s.type === 'frontend');
  const backendService = config.services.find((s) => s.type === 'backend');

  const frontendUrl = frontendService ? `http://${frontendService.domain}` : undefined;
  const backendUrl = backendService ? `http://${backendService.domain}` : undefined;

  // 3. Prepare runtime info and environment variables for each service
  const runtimeServices: ServiceRuntimeInfo[] = config.services.map((service, index) => {
    const internalPort = ports[index];
    const cleanUrl = `http://${service.domain}`;
    const env: Record<string, string> = {
      ...(service.customEnv || {}),
      PORT: String(internalPort),
    };

    if (service.portEnvVar && service.portEnvVar !== 'PORT') {
      env[service.portEnvVar] = String(internalPort);
    }

    if (service.type === 'frontend') {
      if (backendUrl) {
        env.NEXT_PUBLIC_API_URL = backendUrl;
        env.VITE_API_URL = backendUrl;
        env.REACT_APP_API_URL = backendUrl;
      }
      env.NEXT_PUBLIC_APP_URL = cleanUrl;
      env.VITE_APP_URL = cleanUrl;
      env.FAST_REFRESH = 'true';
      env.FORCE_COLOR = '1';
      // Zero-config OAuth: Mask/proxy all requests to login through localhost:3000
      // to comply with Google Cloud Console and strict OAuth 2.0 provider policies
      env.NEXTAUTH_URL = 'http://localhost:3000';
      env.AUTH_URL = 'http://localhost:3000';
      env.AUTH_TRUST_HOST = 'true';
    } else if (service.type === 'backend') {
      env.APP_URL = cleanUrl;
      if (frontendUrl) {
        env.FRONTEND_URL = frontendUrl;
        env.CORS_ORIGIN = frontendUrl;
      }
    }

    return {
      service,
      port: internalPort,
      url: cleanUrl,
      env,
    };
  });

  // 4. Initialize or register with the Reverse Proxy Gateway on port 80
  const proxyRoutes = runtimeServices.map((s) => ({
    domain: s.service.domain,
    targetPort: s.port,
    serviceName: s.service.name,
    type: s.service.type,
  }));
  const frontendRuntime =
    runtimeServices.find((s) => s.service.type === 'frontend') ||
    (runtimeServices.length === 1 ? runtimeServices[0] : undefined);

  let proxyServer: ReverseProxyServer | undefined;

  if (isGatewayActive) {
    console.log(pc.green('✨ Connected to active Hostmagic Gateway on port 80.'));
    await ReverseProxyServer.registerWithGateway(80, {
      name: config.name,
      routes: proxyRoutes,
      frontendPort: frontendRuntime?.port,
    });
  } else {
    proxyServer = new ReverseProxyServer({
      name: config.name,
      routes: proxyRoutes,
      frontendPort: frontendRuntime?.port,
    });
    try {
      await proxyServer.start(80, 3000);
    } catch (err: any) {
      console.error(
        pc.red(`\n❌ Failed to start reverse proxy on port 80: ${err.message}`)
      );
      process.exit(1);
    }
  }

  // 5. Initialize Process Manager and register shutdown hooks
  const manager = new ProcessManager();
  if (isGatewayActive) {
    manager.setGatewayPort(80);
  }

  manager.onStop(async () => {
    if (proxyServer) {
      await proxyServer.stop();
    } else {
      await ReverseProxyServer.unregisterFromGateway(80, config.name);
    }
  });

  // 6. Print beautiful banner with clean URLs and OAuth info
  printBanner(config.name, runtimeServices, isGatewayActive);

  // 7. Start concurrent child processes
  for (const info of runtimeServices) {
    await manager.startService(rootDir, info, config.name);
  }

  await manager.waitForAll();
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

function printBanner(projectName: string, services: ServiceRuntimeInfo[], isGatewayClient?: boolean): void {
  const sections: string[][] = [];

  // Title
  sections.push([`  🚀 Hostmagic running [${pc.cyan(projectName)}]`]);

  // Services & URLs
  const serviceSection: string[] = [];
  for (const info of services) {
    const role =
      info.service.type === 'frontend'
        ? pc.cyan('[FRONTEND]')
        : info.service.type === 'backend'
        ? pc.magenta('[BACKEND] ')
        : pc.yellow('[CUSTOM]  ');

    serviceSection.push(`  • ${role} ${pc.bold(info.service.name)}: ${pc.underline(pc.green(info.url))}`);
  }

  // Settings Dashboard URL
  serviceSection.push(`  • ${pc.cyan('[SETTINGS]')} ${pc.bold('hostmagic.settings')}: ${pc.underline(pc.green('http://hostmagic.settings'))}`);

  if (services.some((s) => s.service.type === 'frontend')) {
    serviceSection.push(`  • ${pc.blue('[OAUTH]   ')} ${pc.bold('localhost:3000')}: ${pc.underline(pc.green('http://localhost:3000'))} ${pc.dim('(OAuth)')}`);
  }
  sections.push(serviceSection);

  // Footer instructions
  const proxyMsg = isGatewayClient
    ? '  ⚡ Joined shared Port 80 Gateway (multi-project concurrent mode)'
    : '  ⚡ Port 80 Gateway active (multi-project concurrent reverse proxy)';
  sections.push([
    pc.dim(proxyMsg),
    pc.dim('  Press ESC or Ctrl+C at any time to gracefully stop all services.'),
  ]);

  // Compute maximum visual width dynamically
  const allLines = sections.flat();
  const maxContentWidth = Math.max(...allLines.map((l) => getVisualWidth(l)), 68);
  const boxWidth = maxContentWidth + 2;
  const line = '─'.repeat(boxWidth);

  console.log(pc.magenta(`┌${line}┐`));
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

