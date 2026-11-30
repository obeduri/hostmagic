import './url-patch.js';
import http from 'node:http';
import url from 'node:url';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import httpProxy from 'http-proxy';
import pc from 'picocolors';
import { syncHostsBlock, clearHostsBlock, HOSTMAGIC_SETTINGS_DOMAIN, ensureSystemHostsEntry } from './hosts.js';
import {
  getKnownProjects,
  registerProjectInGlobalRegistry,
  unregisterProjectFromGlobalRegistry,
  loadRegistry,
  saveRegistry,
  setProjectAutostart,
} from './registry.js';
import { pickFolderDialog } from './dialog.js';
import { ProcessManager } from './process-manager.js';
import { allocateUniquePorts } from './port.js';
import { freePortIfOccupied, checkAndCleanNextLock } from './port-killer.js';
import { getDefaultDashboardTemplate } from './dashboard-template.js';
import { detectServices } from './detector.js';
import {
  isAutostartEnabled,
  enableAutostart,
  disableAutostart,
  getAutostartStatus,
} from './autostart.js';
import { SUPPORTED_IDES, launchIde, type IdeDefinition } from './ide-launcher.js';
import {
  getFaviconHtmlLinks,
  getFaviconIcoBuffer,
  getLogoBuffer,
  getLogoDataUri,
  getLogoPngBuffer,
  getPwaManifest,
  getPwaServiceWorker,
} from './pwa-assets.js';
import { HOSTMAGIC_VERSION } from './version.js';
import type {
  HostmagicConfig,
  DashboardProjectInfo,
  ServiceRuntimeInfo,
  ServiceConfig,
} from '../types.js';

export interface ProxyRoute {
  domain: string;
  targetPort: number;
  serviceName?: string;
  type?: 'frontend' | 'backend' | 'custom' | string;
}

export interface ProjectRegistration {
  name: string;
  routes: ProxyRoute[];
  frontendPort?: number;
}

export interface ReverseProxyServerOptions {
  showProjectLogs?: boolean;
}

function escapeHtmlText(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function renderOAuthRedirectHtml(targetUrl: string, targetDomain: string): string {
  const safeDomain = escapeHtmlText(targetDomain);
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>OAuth Bridge Redirect</title>
    ${getFaviconHtmlLinks()}
    <style>
      body{margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#f4f3ee;color:#0a0a0a;font-family:system-ui,-apple-system,sans-serif;}
      .card{background:#ffffff;border:2px solid #66665f;padding:20px 24px;max-width:460px;width:100%;}
      .tag{display:inline-block;background:#d93200;color:#fff;font-weight:700;font-size:11px;padding:2px 7px;margin-bottom:10px;font-family:monospace;}
      p{margin:0;font-size:14px;font-family:monospace;}
      @media(prefers-color-scheme:dark){body{background:#2a2a2a;color:#f4f3ee;}.card{background:#0b0b0a;border-color:#161616;}.tag{background:#d93200;}}
    </style>
    <script>
      var target = ${JSON.stringify(targetUrl)};
      if (window.location.hash) {
        window.location.replace(target + window.location.hash);
      } else {
        window.location.replace(target);
      }
    </script>
  </head>
  <body>
    <div class="card">
      <div class="tag">OAUTH 2.0 BRIDGE</div>
      <p>Redirecting to ${safeDomain}...</p>
    </div>
  </body>
</html>`;
}

export class ReverseProxyServer {
  private server: http.Server;
  private oauthBridgeServer?: http.Server;
  private proxy: httpProxy;
  private routes: Map<string, number> = new Map();
  private projects: Map<string, ProjectRegistration> = new Map();
  private projectProcessManagers: Map<string, ProcessManager> = new Map();
  private showProjectLogs = false;
  private activeLocalhostTarget?: string;
  private listeningPort = 80;
  private oauthPort = 3000;
  private oauthStateCache: Map<
    string,
    { domain: string; cookies?: string[]; timestamp: number }
  > = new Map();
  private lastOAuthDomain?: string;
  private lastActiveDomain?: string;
  private lastActiveProject?: string;

  private static logBuffers: Map<string, string[]> = new Map();
  private static MAX_LOG_LINES = 1000;

  public static appendLog(key: string, line: string): void {
    const cleanKey = key.toLowerCase().trim();
    let buffer = ReverseProxyServer.logBuffers.get(cleanKey);
    if (!buffer) {
      buffer = [];
      ReverseProxyServer.logBuffers.set(cleanKey, buffer);
    }
    buffer.push(line);
    if (buffer.length > ReverseProxyServer.MAX_LOG_LINES) {
      buffer.shift();
    }
  }

  public static getLogs(key: string): string[] {
    const cleanKey = key.toLowerCase().trim();
    return ReverseProxyServer.logBuffers.get(cleanKey) || [];
  }

  public static clearLogs(key?: string): void {
    if (key) {
      ReverseProxyServer.logBuffers.delete(key.toLowerCase().trim());
    } else {
      ReverseProxyServer.logBuffers.clear();
    }
  }

  public static async pushLogsToGateway(
    port: number = 80,
    target: string,
    lines: string[]
  ): Promise<boolean> {
    return new Promise((resolve) => {
      const payload = JSON.stringify({ target, lines });
      const req = http.request(
        `http://127.0.0.1:${port}/__hostmagic/api/logs/push`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
          },
          timeout: 2000,
        },
        (res) => {
          resolve(res.statusCode === 200);
        }
      );

      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });

      req.write(payload);
      req.end();
    });
  }

  private static customTemplateHtml?: string;

  public static getDashboardTemplate(): string {
    return ReverseProxyServer.customTemplateHtml || ReverseProxyServer.getDefaultDashboardTemplate();
  }

  public static setDashboardTemplate(template: string): void {
    ReverseProxyServer.customTemplateHtml = template;
  }

  public static async refreshSettingsOnGateway(
    port: number = 80,
    template?: string
  ): Promise<boolean> {
    return new Promise((resolve) => {
      const payload = JSON.stringify({
        template: template || ReverseProxyServer.getDashboardTemplate(),
      });
      const req = http.request(
        `http://127.0.0.1:${port}/__hostmagic/api/refresh-settings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
          },
          timeout: 2000,
        },
        (res) => {
          resolve(res.statusCode === 200);
        }
      );

      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });

      req.write(payload);
      req.end();
    });
  }

  constructor(
    initialProject?: ProjectRegistration,
    options?: ReverseProxyServerOptions
  ) {
    this.showProjectLogs = Boolean(options?.showProjectLogs);
    this.proxy = httpProxy.createProxyServer({
      changeOrigin: true,
      xfwd: false,
      ws: true,
    });

    if (initialProject) {
      this.registerProject(initialProject);
    }

    // Universal OAuth 2.0 Authorization URL Rewriting:
    // If an authorization initiation redirect uses a .test or .local redirect_uri,
    // rewrite it to http://localhost:3000 for compatibility with providers that disallow custom HTTP TLDs,
    // and remember the origin domain and initiation cookies in oauthStateCache.
    this.proxy.on('proxyRes', (proxyRes, req) => {
      const rawHost = req.headers.host || '';
      const host = rawHost.split(':')[0].toLowerCase();
      const location = proxyRes.headers['location'];

      if (location) {
        const bridgePort = 3000;
        const targetDomain =
          (host && host !== 'localhost' && host !== '127.0.0.1' ? host : undefined) ||
          this.lastOAuthDomain ||
          this.lastActiveDomain ||
          this.getDefaultProjectDomain();

        // 1. Check if response is redirecting back to localhost:3000 (e.g. NextAuth callbackUrl, session redirect)
        // Rewrite back to active .test domain so developer stays on their project domain!
        let isLocalBridgeRedirect = false;
        try {
          const parsedLoc = new URL(location, `http://${rawHost}`);
          if (
            (parsedLoc.hostname === 'localhost' || parsedLoc.hostname === '127.0.0.1') &&
            (parsedLoc.port === '3000' || (this.oauthPort && parsedLoc.port === String(this.oauthPort)) || !parsedLoc.port) &&
            !parsedLoc.searchParams.has('client_id')
          ) {
            isLocalBridgeRedirect = true;
            if (targetDomain) {
              proxyRes.headers['location'] = `http://${targetDomain}${parsedLoc.pathname}${parsedLoc.search}${parsedLoc.hash}`;
            }
          }
        } catch {}

        // 2. Outbound OAuth Authorization URL rewriting (e.g. Google, GitHub, Auth0)
        if (!isLocalBridgeRedirect) {
          const isOAuthRedirect =
            location.includes('redirect_uri=') ||
            ((location.includes('/oauth') || location.includes('/authorize') || location.includes('/auth/')) &&
             !location.includes('localhost') &&
             !location.includes('127.0.0.1'));

          if (isOAuthRedirect) {
            if (host && (host.endsWith('.test') || host.endsWith('.local') || this.routes.has(host))) {
              this.lastOAuthDomain = host;
            }

            try {
              const parsed = new URL(location);
              const state = parsed.searchParams.get('state');
              if (state && targetDomain) {
                const rawSetCookie = proxyRes.headers['set-cookie'];
                const cookies = rawSetCookie
                  ? (Array.isArray(rawSetCookie) ? rawSetCookie : [rawSetCookie])
                  : undefined;
                this.oauthStateCache.set(state, {
                  domain: targetDomain,
                  cookies,
                  timestamp: Date.now(),
                });
              }

              const redirectUri = parsed.searchParams.get('redirect_uri');
              if (redirectUri) {
                let rewrittenUri = redirectUri;
                try {
                  const parsedRedirect = new URL(redirectUri);
                  if (
                    parsedRedirect.hostname.endsWith('.test') ||
                    parsedRedirect.hostname.endsWith('.local') ||
                    this.routes.has(parsedRedirect.hostname.toLowerCase()) ||
                    ((parsedRedirect.hostname === 'localhost' || parsedRedirect.hostname === '127.0.0.1') && parsedRedirect.protocol === 'https:')
                  ) {
                    rewrittenUri = `http://localhost:${bridgePort}${parsedRedirect.pathname}${parsedRedirect.search}${parsedRedirect.hash}`;
                  }
                } catch {
                  rewrittenUri = redirectUri
                    .replace(/https?:\/\/[^/]+\.(test|local)/gi, `http://localhost:${bridgePort}`)
                    .replace(/https:\/\/localhost(:\d+)?/gi, `http://localhost:${bridgePort}`);
                }

                if (rewrittenUri !== redirectUri) {
                  parsed.searchParams.set('redirect_uri', rewrittenUri);
                  proxyRes.headers['location'] = parsed.toString();
                }
              }
            } catch {
              if (
                location.includes('.test') ||
                location.includes('.local') ||
                location.includes('https%3A%2F%2Flocalhost') ||
                location.includes('https://localhost')
              ) {
                proxyRes.headers['location'] = location
                  .replace(/https?%3A%2F%2F[^%]+?\.(test|local)/gi, `http%3A%2F%2Flocalhost%3A${bridgePort}`)
                  .replace(/https(%3A%2F%2Flocalhost)/gi, 'http$1')
                  .replace(/https:\/\/localhost/gi, 'http://localhost');
              }
            }
          }
        }
      }

      // Sanitize cookies for local development:
      // Remove '; Domain=localhost' or '; Domain=127.0.0.1' so cookie binds to current origin
      // Remove '; Secure' so cookie works over local HTTP
      // Strip '__Secure-' and '__Host-' prefixes because browsers discard prefixed cookies over plain HTTP
      const rawSetCookie = proxyRes.headers['set-cookie'];
      if (rawSetCookie) {
        const cookies = (Array.isArray(rawSetCookie) ? rawSetCookie : [rawSetCookie]).map((c) =>
          c.replace(/;\s*domain=(localhost|127\.0\.0\.1)/gi, '')
           .replace(/;\s*secure/gi, '')
           .replace(/^(__Secure-|__Host-)/i, '')
           .replace(/next-auth\.callback-url=https(%3A%2F%2Flocalhost)/gi, 'next-auth.callback-url=http$1')
        );
        proxyRes.headers['set-cookie'] = cookies;
      }

      // Sanitize Access-Control-Allow-Origin for local development HMR/API:
      const allowOrigin = proxyRes.headers['access-control-allow-origin'];
      if (allowOrigin && (allowOrigin.includes('127.0.0.1') || allowOrigin.includes('localhost'))) {
        if (host && host !== 'localhost' && host !== '127.0.0.1') {
          proxyRes.headers['access-control-allow-origin'] = `http://${host}`;
        }
      }

      // Guarantee instant, unbuffered HMR updates (Next.js Fast Refresh, Vite HMR, Turbopack, Astro, Remix SSE):
      const reqUrl = req?.url || '';
      const contentType = proxyRes.headers['content-type'] || '';
      const isHmrStreamOrChunk =
        reqUrl.includes('webpack-hmr') ||
        reqUrl.includes('turbopack-hmr') ||
        reqUrl.includes('hot-update') ||
        reqUrl.includes('/@vite') ||
        reqUrl.includes('/_next/static/webpack/') ||
        contentType.includes('text/event-stream');

      if (isHmrStreamOrChunk) {
        // Disable intermediate caching so changed styles, components, and chunks are fetched fresh immediately
        proxyRes.headers['cache-control'] = 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0';
        proxyRes.headers['pragma'] = 'no-cache';
        proxyRes.headers['expires'] = '0';
        // Disable buffering for real-time Server-Sent Events (SSE) and fast chunk delivery
        proxyRes.headers['x-accel-buffering'] = 'no';
      }
    });

    // Error handler for proxy errors (e.g. backend service still spinning up or WebSocket disconnect)
    this.proxy.on('error', (err: any, req: any, res: any) => {
      const host = (req?.headers?.host || '').split(':')[0].toLowerCase();
      const targetPort = this.routes.get(host);

      if (res && !res.headersSent && typeof res.writeHead === 'function') {
        res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="utf-8" />
              <meta name="viewport" content="width=device-width, initial-scale=1.0" />
              <title>Hostmagic - Service Starting</title>
              ${getFaviconHtmlLinks()}
              <link rel="preconnect" href="https://fonts.googleapis.com" />
              <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
              <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500;700&family=Schibsted+Grotesk:wght@500;700;800&display=swap" rel="stylesheet" />
              <style>
                :root { --bg:#f4f3ee; --surface:#ffffff; --ink:#0a0a0a; --muted:#4a4a45; --border:#66665f; --accent:#d93200; --accent-text:#b82a00; }
                @media (prefers-color-scheme: dark) { :root { --bg:#2a2a2a; --surface:#0b0b0a; --ink:#f4f3ee; --muted:#c2c0b6; --border:#161616; --accent:#d93200; --accent-text:#ff5d2e; } }
                * { box-sizing:border-box; margin:0; padding:0; }
                body { font-family:'Schibsted Grotesk',system-ui,sans-serif; min-height:100dvh; display:flex; align-items:center; justify-content:center; padding:24px; background:var(--bg); color:var(--ink); }
                .ledger { width:100%; max-width:540px; background:var(--surface); border:2px solid var(--border); }
                .head { padding:14px 20px; border-bottom:2px solid var(--border); display:flex; align-items:center; justify-content:space-between; }
                .brand { font-weight:800; font-size:15px; letter-spacing:-0.02em; display:flex; align-items:center; gap:8px; }
                .mark { width:22px; height:22px; background:var(--accent); color:#fff; display:inline-grid; place-items:center; font-weight:800; font-size:13px; border:1px solid var(--border); }
                .stamp { font-family:'IBM Plex Mono',monospace; font-size:11px; font-weight:700; color:var(--accent-text); }
                .body { padding:24px 20px; }
                h1 { font-family:'IBM Plex Mono',monospace; font-size:20px; font-weight:700; margin-bottom:10px; }
                p { font-size:14px; color:var(--muted); line-height:1.5; }
                code { font-family:'IBM Plex Mono',monospace; color:var(--ink); font-weight:700; }
              </style>
            </head>
            <body>
              <div class="ledger">
                <div class="head">
                  <div class="brand"><span class="mark">H</span><span>Hostmagic Gateway</span></div>
                  <span class="stamp">503 &middot; STARTING</span>
                </div>
                <div class="body">
                  <h1>${host}</h1>
                  <p>Upstream service is starting up on internal port <code>:${targetPort || 'unknown'}</code>. Refresh in a few seconds.</p>
                </div>
              </div>
            </body>
          </html>
        `);
      } else if (res && typeof res.destroy === 'function' && !res.destroyed) {
        try { res.destroy(); } catch {}
      }
    });

    this.server = http.createServer(this.requestHandler);
    this.server.on('upgrade', this.upgradeHandler);
  }

  private oauthBridgeRequestHandler = async (
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> => {
    // Universal OAuth 2.0 Bridge: Catch any request arriving at localhost:3000
    // and seamlessly redirect to http://[target_domain].test<path><query>
    const targetDomain = this.resolveTargetDomain(req);
    if (targetDomain) {
      const statusCode = req.method === 'POST' ? 307 : 302;
      const targetUrl = `http://${targetDomain}${req.url || '/'}`;

      const headers: Record<string, any> = {
        Location: targetUrl,
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Type': 'text/html; charset=utf-8',
      };

      // Transfer any cookies associated with OAuth state or present on localhost
      const setCookies: string[] = [];
      try {
        const parsedUrl = new URL(req.url || '/', 'http://localhost');
        const state = parsedUrl.searchParams.get('state');
        if (state && this.oauthStateCache.has(state)) {
          const cached = this.oauthStateCache.get(state);
          if (cached?.cookies) {
            for (const c of cached.cookies) {
              const clean = c
                .replace(/;\s*domain=[^;]+/gi, '')
                .replace(/;\s*secure/gi, '')
                .replace(/^(__Secure-|__Host-)/i, '');
              setCookies.push(clean);
            }
          }
        }
      } catch {}

      const cookieHeader = req.headers.cookie || '';
      if (cookieHeader) {
        const parts = cookieHeader.split(';');
        for (const part of parts) {
          const trimmed = part.trim();
          if (trimmed && !trimmed.startsWith('hostmagic_target=')) {
            const cleanNameVal = trimmed.replace(/^(__Secure-|__Host-)/i, '');
            setCookies.push(`${cleanNameVal}; Path=/; SameSite=Lax`);
          }
        }
      }

      if (setCookies.length > 0) {
        headers['Set-Cookie'] = setCookies;
      }

      res.writeHead(statusCode, headers);
      res.end(renderOAuthRedirectHtml(targetUrl, targetDomain));
      return;
    }

    // Fall back to general request handler if no target domain is known
    await this.requestHandler(req, res);
  };

  private requestHandler = async (
    req: http.IncomingMessage,
    res: http.ServerResponse
  ): Promise<void> => {
    const rawHost = req.headers.host || '';
    const host = rawHost.split(':')[0].toLowerCase();
    const url = req.url || '/';

    const isSettingsHost =
      host === HOSTMAGIC_SETTINGS_DOMAIN ||
      host === 'settings.hostmagic' ||
      host.startsWith('hostmagic.settings:') ||
      host.startsWith('settings.hostmagic:');

    // Track active domain when developer visits any registered project domain
    if (host && host !== 'localhost' && host !== '127.0.0.1' && !isSettingsHost) {
      if (this.routes.has(host)) {
        this.lastActiveDomain = host;
      }
      if (url.includes('/api/auth') || url.includes('/auth/') || url.includes('/login') || url.includes('/signin')) {
        this.lastOAuthDomain = host;
      }
      for (const [pName, p] of this.projects.entries()) {
        if (p.routes.some((r) => r.domain === host)) {
          this.lastActiveProject = pName;
          break;
        }
      }
    }

    const pathname = (url.split('?')[0] || '/').toLowerCase();

    // PWA Manifest
    if (
      pathname === '/__hostmagic/manifest.json' ||
      pathname === '/__hostmagic/manifest.webmanifest' ||
      (isSettingsHost && (pathname === '/manifest.json' || pathname === '/manifest.webmanifest'))
    ) {
      res.writeHead(200, {
        'Content-Type': 'application/manifest+json; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
      res.end(getPwaManifest(isSettingsHost, host));
      return;
    }

    // PWA Service Worker
    if (pathname === '/__hostmagic/sw.js' || (isSettingsHost && pathname === '/sw.js')) {
      res.writeHead(200, {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Service-Worker-Allowed': '/',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(getPwaServiceWorker());
      return;
    }

    // PWA Logo, Favicon & App Icons
    if (
      pathname === '/__hostmagic/magichost.webp' ||
      pathname === '/__hostmagic/logo.webp' ||
      pathname === '/__hostmagic/favicon.ico' ||
      pathname === '/__hostmagic/favicon.png' ||
      pathname === '/magichost.webp' ||
      (isSettingsHost && (
        pathname === '/favicon.ico' ||
        pathname === '/favicon.png' ||
        pathname === '/apple-touch-icon.png' ||
        pathname === '/apple-touch-icon-precomposed.png' ||
        pathname === '/logo.webp'
      )) ||
      (pathname === '/favicon.ico' && !this.routes.has(host))
    ) {
      const isIco = pathname.endsWith('.ico');
      const isPng = pathname.endsWith('.png');
      const assetBuffer = isIco
        ? getFaviconIcoBuffer()
        : isPng
        ? getLogoPngBuffer()
        : getLogoBuffer();
      const contentType = isIco ? 'image/x-icon' : isPng ? 'image/png' : 'image/webp';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*',
        'Content-Length': assetBuffer.length,
      });
      res.end(assetBuffer);
      return;
    }

    // 1. Hostmagic Settings & Hub Dashboard
    if (
      (isSettingsHost && (url === '/' || url === '' || url === '/settings' || url === '/dashboard')) ||
      url === '/__hostmagic' ||
      url === '/__hostmagic/' ||
      url === '/__hostmagic/hub' ||
      url === '/__hostmagic/settings'
    ) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(this.renderSettingsDashboardHtml());
      return;
    }

    // 2. Hostmagic Settings & Logs REST API
    const isApiRequest = url.startsWith('/__hostmagic/api/') || (isSettingsHost && url.startsWith('/api/'));
    if (isApiRequest) {
      const apiPath = url.startsWith('/__hostmagic/api/')
        ? url.slice('/__hostmagic/api/'.length).split('?')[0]
        : url.slice('/api/'.length).split('?')[0];

      if (apiPath === 'status' && req.method === 'GET') {
        const allRoutes: Array<{
          domain: string;
          targetPort: number;
          projectName: string;
          serviceName: string;
          type: string;
        }> = [];

        for (const [pName, p] of this.projects.entries()) {
          for (const r of p.routes) {
            allRoutes.push({
              domain: r.domain,
              targetPort: r.targetPort,
              projectName: pName,
              serviceName: r.serviceName || r.domain.split('.')[0],
              type: r.type || (p.frontendPort === r.targetPort ? 'frontend' : 'custom'),
            });
          }
        }

        for (const [domain, port] of this.routes.entries()) {
          if (!allRoutes.some((r) => r.domain.toLowerCase() === domain.toLowerCase())) {
            allRoutes.push({
              domain,
              targetPort: port,
              projectName: 'standalone',
              serviceName: domain.split('.')[0],
              type: 'custom',
            });
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            hostmagic: true,
            version: HOSTMAGIC_VERSION,
            projects: Array.from(this.projects.values()),
            routes: allRoutes,
          })
        );
        return;
      }

      if (apiPath === 'logs' && req.method === 'GET') {
        const parsedUrl = new URL(url, `http://${rawHost}`);
        const target = parsedUrl.searchParams.get('target') || '';
        let logs = ReverseProxyServer.getLogs(target);

        if ((!logs || logs.length === 0) && target) {
          const targetLower = target.toLowerCase().trim();
          const candidateKeys = new Set<string>();

          const project =
            this.projects.get(target) ||
            Array.from(this.projects.values()).find(
              (p) => p.name.toLowerCase() === targetLower
            );
          if (project) {
            for (const r of project.routes) {
              if (r.domain) candidateKeys.add(r.domain.toLowerCase().trim());
            }
          }

          const known = await getKnownProjects().catch(() => []);
          const matched = known.find(
            (p: any) => p.name.toLowerCase() === targetLower
          );
          if (matched && matched.services) {
            for (const s of matched.services) {
              if (s.domain) candidateKeys.add(s.domain.toLowerCase().trim());
            }
          }

          if (targetLower.endsWith('.test')) {
            candidateKeys.add(targetLower.replace(/\.test$/, ''));
          } else {
            candidateKeys.add(`${targetLower}.test`);
          }

          const aggregated: string[] = [];
          for (const key of candidateKeys) {
            const buf = ReverseProxyServer.getLogs(key);
            if (buf && buf.length > 0) {
              aggregated.push(...buf);
            }
          }

          if (aggregated.length > 0) {
            logs = aggregated;
          }
        }

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ target, logs }));
        return;
      }

      if (apiPath === 'logs/push' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          if (body) {
            const lines: string[] = Array.isArray(body.lines) ? body.lines : [body.line || ''];
            const targets: string[] = [body.target, body.domain, body.name, body.projectName].filter(Boolean);
            for (const t of targets) {
              for (const line of lines) {
                if (line) ReverseProxyServer.appendLog(t, line);
              }
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, count: lines.length }));
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid logs payload' }));
        return;
      }

      if (apiPath === 'routes' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          if (body && body.domain && body.targetPort) {
            const cleanDomain = String(body.domain).toLowerCase().trim();
            const portNum = parseInt(String(body.targetPort), 10);
            const projName = String(body.name || body.projectName || 'custom').trim();
            const sName = String(body.serviceName || cleanDomain.split('.')[0]).trim();
            const sType = String(body.type || 'custom').trim();

            this.registerRoute(cleanDomain, portNum);

            let proj = this.projects.get(projName);
            if (!proj) {
              proj = { name: projName, routes: [] };
              this.projects.set(projName, proj);
            }
            proj.routes = proj.routes.filter((r) => r.domain.toLowerCase() !== cleanDomain);
            proj.routes.push({
              domain: cleanDomain,
              targetPort: portNum,
              serviceName: sName,
              type: sType,
            });

            try {
              await syncHostsBlock(projName, proj.routes.map((r) => r.domain));
            } catch {}

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                success: true,
                route: { domain: cleanDomain, targetPort: portNum, projectName: projName },
              })
            );
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid route payload' }));
        return;
      }

      if (apiPath === 'routes' && req.method === 'DELETE') {
        try {
          const body = await this.readJsonBody(req);
          if (body && (body.domain || body.name)) {
            const cleanDomain = body.domain ? String(body.domain).toLowerCase().trim() : undefined;
            const projName = body.name || body.projectName;

            if (cleanDomain) {
              this.routes.delete(cleanDomain);
              for (const [pName, p] of this.projects.entries()) {
                p.routes = p.routes.filter((r) => r.domain.toLowerCase() !== cleanDomain);
                if (p.routes.length === 0 && (!projName || projName === pName)) {
                  this.projects.delete(pName);
                }
              }
            } else if (projName) {
              this.unregisterProject(projName);
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, deleted: cleanDomain || projName }));
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid delete route payload' }));
        return;
      }

      if (apiPath === 'projects' && req.method === 'GET') {
        const projects = await this.getDashboardProjects();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ hostmagic: true, projects }));
        return;
      }

      if (apiPath === 'projects/start' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const target = body?.name || body?.path || body?.projectName;
          if (!target) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Project name or path is required' }));
            return;
          }
          const result = await this.startProjectByNameOrPath(target);
          if (result.success) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: result.error || 'Failed to start project' }));
          }
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
          return;
        }
      }

      if ((apiPath === 'projects/restart' || apiPath === 'projects/restart-all') && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const target = body?.name || body?.path || body?.projectName;
          if (target) {
            const result = await this.startProjectByNameOrPath(target);
            if (result.success) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify(result));
            } else {
              res.writeHead(400, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: result.error || 'Failed to restart project' }));
            }
          } else {
            const running = Array.from(this.projectProcessManagers.keys());
            for (const name of running) {
              await this.startProjectByNameOrPath(name);
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, restarted: running }));
          }
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
          return;
        }
      }

      if (apiPath === 'projects/stop' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const target = body?.name || body?.projectName;
          if (!target) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Project name is required' }));
            return;
          }
          const result = await this.stopProjectByName(target);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(result));
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
          return;
        }
      }

      if (apiPath === 'projects/add' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const pPath = body?.path ? String(body.path).trim() : undefined;
          if (!pPath) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Directory path is required' }));
            return;
          }
          const resolvedPath = path.resolve(pPath);
          const configPath = path.join(resolvedPath, '.hostmagic.json');
          if (!existsSync(configPath)) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: `.hostmagic.json not found in "${resolvedPath}"` }));
            return;
          }
          const raw = await fs.readFile(configPath, 'utf-8');
          const config: HostmagicConfig = JSON.parse(raw);
          const entry = await registerProjectInGlobalRegistry(config, resolvedPath);
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, project: entry }));
          return;
        } catch (err: any) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Failed to add project' }));
          return;
        }
      }

      if ((apiPath === 'projects/pick-folder' || apiPath === 'projects/browse') && (req.method === 'POST' || req.method === 'GET')) {
        try {
          const picked = await pickFolderDialog('Select Project Folder containing .hostmagic.json');
          if (!picked) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, cancelled: true }));
            return;
          }
          const resolvedPath = path.resolve(picked);
          const configPath = path.join(resolvedPath, '.hostmagic.json');
          let hasConfig = false;
          let config: HostmagicConfig | undefined;
          if (existsSync(configPath)) {
            try {
              const raw = await fs.readFile(configPath, 'utf-8');
              config = JSON.parse(raw);
              hasConfig = true;
            } catch {}
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, path: resolvedPath, hasConfig, config }));
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Failed to open folder picker dialog' }));
          return;
        }
      }

      if (apiPath === 'projects/init-folder' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          let targetPath = body?.path ? String(body.path).trim() : undefined;
          if (!targetPath) {
            const picked = await pickFolderDialog('Select Project Folder for Hostmagic Initialization');
            if (!picked) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: false, cancelled: true }));
              return;
            }
            targetPath = picked;
          }
          const result = await this.initProjectAtFolder(targetPath, body?.domain);
          if (result.success) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(result));
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: result.error || 'Failed to initialize project' }));
          }
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Failed to initialize project folder' }));
          return;
        }
      }

      if (apiPath === 'projects' && req.method === 'DELETE') {
        let target: string | undefined;
        try {
          const body = await this.readJsonBody(req);
          const rawTarget = body?.name || body?.projectName;
          if (rawTarget) {
            target = String(rawTarget).trim();
          }
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Invalid JSON payload' }));
          return;
        }

        if (!target) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Project name is required' }));
          return;
        }

        if (target.toLowerCase() === 'system') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: 'Cannot delete the system entry' }));
          return;
        }

        try {
          const knownBefore = await getKnownProjects().catch(() => []);
          const matchedKnown = knownBefore.find(
            (p) => p.name.toLowerCase() === target!.toLowerCase()
          );

          let hostsCleared = true;
          let hostsError: string | undefined;
          try {
            await clearHostsBlock(target);
          } catch (err: any) {
            hostsCleared = false;
            hostsError = err?.message || 'Failed to update system hosts file';
          }

          await this.stopProjectByName(target);
          if (matchedKnown?.services) {
            for (const s of matchedKnown.services) {
              if (s.domain) {
                this.routes.delete(s.domain.toLowerCase().trim());
              }
            }
          }
          await unregisterProjectFromGlobalRegistry(target, !hostsCleared);
          ReverseProxyServer.clearLogs(target);

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              success: true,
              deleted: target,
              hostsCleared,
              ...(hostsError ? { hostsError } : {}),
            })
          );
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              success: false,
              error: err?.message || 'Failed to delete project',
            })
          );
          return;
        }
      }

      if (apiPath === 'projects/customize' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const target = body?.name || body?.projectName;
          if (target) {
            const registry = await loadRegistry();
            const project = registry.projects.find(
              (p) => p.name.toLowerCase() === String(target).toLowerCase()
            );
            if (project) {
              if (body.icon !== undefined) project.icon = body.icon || undefined;
              if (body.color !== undefined) project.color = body.color || undefined;
              if (body.autostart !== undefined) project.autostart = Boolean(body.autostart);
              await saveRegistry(registry);

              if (project.path && existsSync(project.path)) {
                const configPath = path.join(project.path, '.hostmagic.json');
                if (existsSync(configPath)) {
                  try {
                    const raw = await fs.readFile(configPath, 'utf-8');
                    const conf = JSON.parse(raw);
                    if (body.autostart !== undefined) conf.autostart = Boolean(body.autostart);
                    await fs.writeFile(configPath, JSON.stringify(conf, null, 2), 'utf-8');
                  } catch {}
                }
              }
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(
              JSON.stringify({
                success: true,
                name: target,
                icon: body.icon,
                color: body.color,
                autostart: body.autostart,
              })
            );
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Project name is required' }));
        return;
      }

      if (apiPath === 'projects/autostart' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const target = body?.name || body?.projectName;
          if (target && body.autostart !== undefined) {
            const autostart = Boolean(body.autostart);
            await setProjectAutostart(String(target), autostart);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, name: target, autostart }));
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Project name and autostart boolean are required' }));
        return;
      }

      if (apiPath === 'autostart' && req.method === 'GET') {
        const status = await getAutostartStatus();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, ...status }));
        return;
      }

      if (apiPath === 'autostart' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const enable = Boolean(body?.enabled);
          const result = enable ? await enableAutostart() : await disableAutostart();
          const currentStatus = await isAutostartEnabled();
          if (result.success) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, enabled: currentStatus }));
          } else {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: result.error || 'Failed to update autostart setting' }));
          }
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: err.message || 'Internal server error' }));
          return;
        }
      }

      if ((apiPath === 'ides' || apiPath === 'projects/ides') && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, ides: SUPPORTED_IDES }));
        return;
      }

      if ((apiPath === 'projects/open-ide' || apiPath === 'open-ide') && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          const ide = body?.ide || body?.editor || 'vscode';
          let targetPath = body?.path ? String(body.path).trim() : undefined;
          const targetName = body?.name || body?.projectName;
          const targetDomain = body?.domain;

          if (!targetPath && (targetName || targetDomain)) {
            const known = await getKnownProjects();
            const found = known.find(p => {
              if (targetName && p.name.toLowerCase() === String(targetName).toLowerCase()) return true;
              if (targetDomain && p.services?.some(s => s.domain?.toLowerCase() === String(targetDomain).toLowerCase())) return true;
              const baseName = targetDomain ? String(targetDomain).split('.')[0].toLowerCase() : '';
              if (baseName && p.name.toLowerCase() === baseName) return true;
              return false;
            });
            if (found?.path) {
              targetPath = found.path;
            }
          }

          if (!targetPath) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, needPath: true, error: 'Project folder is not linked yet.' }));
            return;
          }

          const launchResult = await launchIde(ide, targetPath);
          res.writeHead(launchResult.success ? 200 : 400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(launchResult));
          return;
        } catch (err: any) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: false, error: err.message || 'Failed to open project in IDE' }));
          return;
        }
      }

      if (apiPath === 'refresh-settings' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          if (body && body.template) {
            ReverseProxyServer.setDashboardTemplate(body.template);
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: 'Settings dashboard updated' }));
          return;
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Failed to refresh settings' }));
          return;
        }
      }
    }

    if (url.startsWith('/__hostmagic/')) {
      if (url === '/__hostmagic/status' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            hostmagic: true,
            version: HOSTMAGIC_VERSION,
            projects: Array.from(this.projects.values()),
          })
        );
        return;
      }

      if (url === '/__hostmagic/register' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          if (body && body.name && Array.isArray(body.routes)) {
            this.registerProject(body);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, project: body.name }));
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid project payload' }));
        return;
      }

      if (url === '/__hostmagic/unregister' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          if (body && body.name) {
            this.unregisterProject(body.name);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true, unregistered: body.name }));
            return;
          }
        } catch {}
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid project payload' }));
        return;
      }

      if (url.startsWith('/__hostmagic/select-target')) {
        const parsedUrl = new URL(req.url || '/', `http://${rawHost}`);
        const target = parsedUrl.searchParams.get('project');
        if (target && this.projects.has(target)) {
          this.activeLocalhostTarget = target;
          res.writeHead(302, {
            'Set-Cookie': `hostmagic_target=${target}; Path=/; SameSite=Lax`,
            Location: '/',
          });
          res.end();
          return;
        }
      }

      if (url === '/__hostmagic/refresh-settings' && req.method === 'POST') {
        try {
          const body = await this.readJsonBody(req);
          if (body && body.template) {
            ReverseProxyServer.setDashboardTemplate(body.template);
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ success: true, message: 'Settings dashboard updated' }));
          return;
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Failed to refresh settings' }));
          return;
        }
      }
    }

    // 2. Localhost & 127.0.0.1 routing (for OAuth callbacks or manual visits)
    if (host === 'localhost' || host === '127.0.0.1') {
      const isOAuthCallback =
        url.includes('/api/auth/callback') ||
        url.includes('/auth/callback') ||
        url.includes('/callback') ||
        (url.includes('code=') && (url.includes('state=') || url.includes('scope=')));

      // If an OAuth callback arrives on localhost port 80, redirect to target .test domain
      if (isOAuthCallback) {
        const targetDomain = this.resolveTargetDomain(req);
        if (targetDomain) {
          const statusCode = req.method === 'POST' ? 307 : 302;
          const targetUrl = `http://${targetDomain}${url}`;
          const headers: Record<string, any> = {
            Location: targetUrl,
            'Cache-Control': 'no-store, no-cache, must-revalidate',
            'Content-Type': 'text/html; charset=utf-8',
          };

          const setCookies: string[] = [];
          try {
            const parsedUrl = new URL(url, 'http://localhost');
            const state = parsedUrl.searchParams.get('state');
            if (state && this.oauthStateCache.has(state)) {
              const cached = this.oauthStateCache.get(state);
              if (cached?.cookies) {
                for (const c of cached.cookies) {
                  const clean = c
                    .replace(/;\s*domain=[^;]+/gi, '')
                    .replace(/;\s*secure/gi, '')
                    .replace(/^(__Secure-|__Host-)/i, '');
                  setCookies.push(clean);
                }
              }
            }
          } catch {}

          const cookieHeader = req.headers.cookie || '';
          if (cookieHeader) {
            const parts = cookieHeader.split(';');
            for (const part of parts) {
              const trimmed = part.trim();
              if (trimmed && !trimmed.startsWith('hostmagic_target=')) {
                const cleanNameVal = trimmed.replace(/^(__Secure-|__Host-)/i, '');
                setCookies.push(`${cleanNameVal}; Path=/; SameSite=Lax`);
              }
            }
          }

          if (setCookies.length > 0) {
            headers['Set-Cookie'] = setCookies;
          }

          res.writeHead(statusCode, headers);
          res.end(renderOAuthRedirectHtml(targetUrl, targetDomain));
          return;
        }
      }

      const targetPort = this.resolveLocalhostTarget(req);
      if (targetPort) {
        this.proxy.web(req, res, { target: `http://127.0.0.1:${targetPort}` });
        return;
      }

      // When multiple projects are running and no specific target selected, show Gateway Hub
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      });
      res.end(this.renderGatewayHubHtml());
      return;
    }

    // 3. Domain-specific routing (e.g. abogando.test, api.abogando.test)
    const targetPort = this.routes.get(host);
    if (targetPort) {
      // Automatically track the project and domain the developer is actively browsing
      this.lastActiveDomain = host;
      for (const [pName, p] of this.projects.entries()) {
        if (p.routes.some((r) => r.domain === host)) {
          this.lastActiveProject = pName;
          break;
        }
      }

      // Zero-config OAuth: Mask all requests to auth endpoints through localhost:3000
      const isAuthRequest =
        url.startsWith('/api/auth') ||
        url.startsWith('/auth') ||
        url.includes('/api/auth/') ||
        url.includes('/auth/callback') ||
        url.includes('/auth/signin');

      const bridgeHost = `localhost:${this.oauthPort || 3000}`;

      if (isAuthRequest) {
        this.lastOAuthDomain = host;
        req.headers['x-forwarded-host'] = bridgeHost;
        req.headers['x-forwarded-proto'] = 'http';
        req.headers['x-forwarded-port'] = String(this.oauthPort || 3000);

        // Mirror cookies so frameworks expecting __Secure- or standard names both find their cookies:
        if (req.headers.cookie) {
          const c = req.headers.cookie;
          if (c.includes('next-auth.') && !c.includes('__Secure-next-auth.')) {
            const secureEquivs = c
              .split(';')
              .map((p) => p.trim())
              .filter((p) => p.startsWith('next-auth.'))
              .map((p) => `__Secure-${p}`)
              .join('; ');
            if (secureEquivs) {
              req.headers.cookie = `${c}; ${secureEquivs}`;
            }
          }
        }

        // Normalize Origin & Referer to match localhost bridge for CSRF validation:
        if (req.headers.origin) {
          req.headers.origin = `http://${bridgeHost}`;
        }
        if (req.headers.referer) {
          req.headers.referer = req.headers.referer.replace(
            /^https?:\/\/[^/]+/i,
            `http://${bridgeHost}`
          );
        }
      }

      // Transparent HMR & Fast Refresh Support for Next.js, Vite, Turbopack, Astro, Remix:
      const isDevResource =
        url.startsWith('/_next/') ||
        url.startsWith('/@vite') ||
        url.startsWith('/__vite') ||
        url.startsWith('/_astro') ||
        url.startsWith('/@fs') ||
        url.startsWith('/@id') ||
        url.startsWith('/__turbopack') ||
        url.startsWith('/_remix') ||
        url.startsWith('/_nuxt') ||
        url.startsWith('/_app') ||
        url.startsWith('/__webpack') ||
        url.includes('webpack-hmr') ||
        url.includes('turbopack-hmr') ||
        url.includes('hot-update') ||
        url.includes('hmr') ||
        url.includes('sockjs-node') ||
        url.includes('/ws');

      if (isDevResource) {
        req.headers['x-forwarded-host'] = rawHost;
        req.headers['x-forwarded-proto'] = 'http';
        req.headers['x-forwarded-for'] = req.socket.remoteAddress || '127.0.0.1';
        if (req.headers.origin) {
          req.headers.origin = `http://127.0.0.1:${targetPort}`;
        }
        if (req.headers.referer) {
          req.headers.referer = req.headers.referer.replace(
            /^https?:\/\/[^/]+/i,
            `http://127.0.0.1:${targetPort}`
          );
        }
      } else if (!isAuthRequest) {
        req.headers['x-forwarded-host'] = rawHost;
        req.headers['x-forwarded-proto'] = 'http';
        req.headers['x-forwarded-for'] = req.socket.remoteAddress || '127.0.0.1';
      }

      this.proxy.web(req, res, {
        target: `http://127.0.0.1:${targetPort}`,
      });
    } else {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(await this.renderNotFoundHtml(rawHost));
    }
  };

  private upgradeHandler = (
    req: http.IncomingMessage,
    socket: any,
    head: Buffer
  ): void => {
    const rawHost = req.headers.host || '';
    const host = rawHost.split(':')[0].toLowerCase();

    let targetPort: number | undefined;
    if (host === 'localhost' || host === '127.0.0.1') {
      targetPort = this.resolveLocalhostTarget(req);
    } else {
      targetPort = this.routes.get(host);
    }

    if (targetPort) {
      // Preserve original host in forwarded headers
      req.headers['x-forwarded-host'] = rawHost;
      req.headers['x-forwarded-proto'] = 'http';
      req.headers['x-forwarded-for'] = req.socket.remoteAddress || '127.0.0.1';

      // Normalize Origin & Referer for WebSocket HMR (Next.js Fast Refresh, Vite HMR, Astro HMR, Remix)
      // When the browser connects from http://<app>.test, Next.js 14/15 and Vite WebSocket
      // servers check whether Origin matches the internal listening address.
      // Normalizing Origin ensures HMR WebSockets are never blocked by cross-origin checks!
      if (req.headers.origin) {
        req.headers.origin = `http://localhost:${targetPort}`;
      }
      if (req.headers['sec-websocket-origin']) {
        req.headers['sec-websocket-origin'] = `http://localhost:${targetPort}`;
      }
      if (req.headers.referer) {
        req.headers.referer = req.headers.referer.replace(
          /^https?:\/\/[^/]+/i,
          `http://localhost:${targetPort}`
        );
      }

      this.proxy.ws(req, socket, head, {
        target: `ws://127.0.0.1:${targetPort}`,
        changeOrigin: true,
      });
    } else {
      socket.destroy();
    }
  };

  public registerProject(project: ProjectRegistration): void {
    // Remove previous routes for this project if re-registering
    if (this.projects.has(project.name)) {
      this.unregisterProject(project.name);
    }

    this.projects.set(project.name, project);
    for (const route of project.routes) {
      this.registerRoute(route.domain, route.targetPort);
    }

    // Project registered silently
  }

  public unregisterProject(projectName: string): void {
    let actualKey = projectName;
    let project = this.projects.get(projectName);
    if (!project) {
      const lower = projectName.toLowerCase();
      for (const [key, val] of this.projects.entries()) {
        if (key.toLowerCase() === lower) {
          actualKey = key;
          project = val;
          break;
        }
      }
    }
    if (!project) return;

    for (const route of project.routes) {
      this.routes.delete(route.domain.toLowerCase().trim());
    }
    this.projects.delete(actualKey);

    if (this.activeLocalhostTarget?.toLowerCase() === actualKey.toLowerCase()) {
      this.activeLocalhostTarget = undefined;
    }
  }

  public async getDashboardProjects(): Promise<DashboardProjectInfo[]> {
    const known = await getKnownProjects();
    const result: DashboardProjectInfo[] = [];
    const processedNames = new Set<string>();

    for (const p of known) {
      const pNameLower = p.name.toLowerCase();
      processedNames.add(pNameLower);

      const activeProject =
        this.projects.get(p.name) ||
        Array.from(this.projects.values()).find(
          (ap) => ap.name.toLowerCase() === pNameLower
        );
      const isRunning = Boolean(activeProject);
      const isStartedByGateway = this.projectProcessManagers.has(pNameLower);

      const servicesWithStatus = (p.services || []).map((s) => {
        const cleanDomain = s.domain;
        const livePort = isRunning && activeProject
          ? activeProject.routes.find((r) => r.domain.toLowerCase() === cleanDomain.toLowerCase())?.targetPort ||
            this.routes.get(cleanDomain.toLowerCase()) ||
            s.port
          : s.port;
        return {
          ...s,
          url: `http://${cleanDomain}`,
          livePort,
        };
      });

      result.push({
        name: p.name,
        path: p.path,
        tld: p.tld || 'test',
        icon: p.icon,
        color: p.color,
        autostart: Boolean(p.autostart),
        status: isRunning ? 'running' : 'stopped',
        services: servicesWithStatus,
        routes: activeProject
          ? activeProject.routes
          : (p.services || []).map((s) => ({
              domain: s.domain,
              targetPort: s.port || 0,
              serviceName: s.name,
              type: s.type,
            })),
        startedByGateway: isStartedByGateway,
      });
    }

    // Also include any actively running projects that might not have been in registry
    for (const [pName, p] of this.projects.entries()) {
      if (!processedNames.has(pName.toLowerCase()) && pName !== 'standalone' && pName !== 'custom') {
        processedNames.add(pName.toLowerCase());
        const servicesWithStatus = p.routes.map((r) => ({
          name: r.serviceName || r.domain.split('.')[0],
          path: '.',
          type: (r.type || (p.frontendPort === r.targetPort ? 'frontend' : 'custom')) as any,
          domain: r.domain,
          command: 'npm run dev',
          port: r.targetPort,
          url: `http://${r.domain}`,
          livePort: r.targetPort,
        }));

        result.push({
          name: p.name,
          path: process.cwd(),
          tld: p.routes[0]?.domain.split('.').pop() || 'test',
          autostart: false,
          status: 'running',
          services: servicesWithStatus,
          routes: p.routes,
          startedByGateway: this.projectProcessManagers.has(pName.toLowerCase()),
        });
      }
    }

    return result;
  }

  public async autoStartProjects(): Promise<string[]> {
    const known = await getKnownProjects();
    const toStart = known.filter((p) => p.autostart && p.path && existsSync(p.path));
    const started: string[] = [];

    for (const proj of toStart) {
      const pKey = proj.name.toLowerCase();
      if (this.projects.has(proj.name) || Array.from(this.projects.values()).some((ap) => ap.name.toLowerCase() === pKey)) {
        continue;
      }
      try {
        const res = await this.startProjectByNameOrPath(proj.name);
        if (res.success) {
          started.push(proj.name);
        }
      } catch {}
    }

    return started;
  }

  public async startProjectByNameOrPath(nameOrPath: string): Promise<{
    success: boolean;
    project?: string;
    error?: string;
  }> {
    const known = await getKnownProjects();
    const query = nameOrPath.toLowerCase().trim();
    const targetProject = known.find(
      (p) =>
        p.name.toLowerCase() === query ||
        path.resolve(p.path).toLowerCase() === path.resolve(nameOrPath).toLowerCase()
    );

    let projectDir = targetProject ? targetProject.path : path.resolve(nameOrPath);
    let configPath = path.join(projectDir, '.hostmagic.json');

    if (!existsSync(configPath)) {
      if (existsSync(path.resolve(nameOrPath, '.hostmagic.json'))) {
        projectDir = path.resolve(nameOrPath);
        configPath = path.join(projectDir, '.hostmagic.json');
      } else {
        return {
          success: false,
          error: `Project directory or .hostmagic.json not found for "${nameOrPath}" at ${projectDir}`,
        };
      }
    }

    let config: HostmagicConfig;
    try {
      const raw = await fs.readFile(configPath, 'utf-8');
      config = JSON.parse(raw);
    } catch (err: any) {
      return { success: false, error: `Failed to read .hostmagic.json: ${err.message}` };
    }

    if (!config.services || config.services.length === 0) {
      return { success: false, error: `No services configured in .hostmagic.json for ${config.name}` };
    }

    const pKey = config.name.toLowerCase();

    // If already running under process manager, stop existing first to restart cleanly
    if (this.projectProcessManagers.has(pKey)) {
      const existing = this.projectProcessManagers.get(pKey);
      if (existing) {
        await existing.stopAll().catch(() => {});
      }
      this.projectProcessManagers.delete(pKey);
    }

    // Ensure host entries exist
    try {
      await ensureSystemHostsEntry();
      const domains = config.services.map((s) => s.domain);
      await syncHostsBlock(config.name, domains);
    } catch {}

    // Ensure dedicated ports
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
      }
    }

    // Clean locks and free occupied ports
    for (const s of config.services) {
      const serviceDir = path.join(projectDir, s.path || '.');
      await checkAndCleanNextLock(serviceDir, true);
      if (s.port) {
        await freePortIfOccupied(s.port, s.name, true);
      }
    }

    const ports = config.services.map((s) => s.port!);
    const frontendService = config.services.find((s) => s.type === 'frontend');
    const backendService = config.services.find((s) => s.type === 'backend');

    const frontendUrl = frontendService ? `http://${frontendService.domain}` : undefined;
    const backendUrl = backendService ? `http://${backendService.domain}` : undefined;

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

    const proxyRoutes = runtimeServices.map((s) => ({
      domain: s.service.domain,
      targetPort: s.port,
      serviceName: s.service.name,
      type: s.service.type,
    }));

    const frontendRuntime =
      runtimeServices.find((s) => s.service.type === 'frontend') ||
      (runtimeServices.length === 1 ? runtimeServices[0] : undefined);

    // Register routes with this gateway instance
    this.registerProject({
      name: config.name,
      routes: proxyRoutes,
      frontendPort: frontendRuntime?.port,
    });

    // Save in global registry
    await registerProjectInGlobalRegistry(config, projectDir).catch(() => {});

    // Create process manager and launch services
    const manager = new ProcessManager({
      quiet: !this.showProjectLogs,
      handleSignals: false,
    });
    manager.setGatewayPort(this.listeningPort);

    for (const info of runtimeServices) {
      await manager.startService(projectDir, info, config.name);
    }

    this.projectProcessManagers.set(pKey, manager);
    return { success: true, project: config.name };
  }

  public async stopProjectByName(name: string): Promise<{
    success: boolean;
    stopped?: string;
    error?: string;
  }> {
    const pKey = name.toLowerCase().trim();
    const manager = this.projectProcessManagers.get(pKey);
    if (manager) {
      await manager.stopAll().catch(() => {});
      this.projectProcessManagers.delete(pKey);
    }

    this.unregisterProject(name);
    return { success: true, stopped: name };
  }

  public async initProjectAtFolder(
    folderPath: string,
    suggestedDomain?: string
  ): Promise<{
    success: boolean;
    project?: string;
    path?: string;
    error?: string;
  }> {
    const resolvedPath = path.resolve(folderPath);
    if (!existsSync(resolvedPath)) {
      return { success: false, error: `Directory not found: ${resolvedPath}` };
    }

    const configPath = path.join(resolvedPath, '.hostmagic.json');
    if (existsSync(configPath)) {
      // Already has .hostmagic.json, load it, register it, sync hosts and start!
      try {
        const raw = await fs.readFile(configPath, 'utf-8');
        const config: HostmagicConfig = JSON.parse(raw);
        await registerProjectInGlobalRegistry(config, resolvedPath);
        if (config.services && config.services.length > 0) {
          try {
            await syncHostsBlock(
              config.name,
              config.services.map((s) => s.domain)
            );
          } catch {}
        }
        await this.startProjectByNameOrPath(config.name);
        return { success: true, project: config.name, path: resolvedPath };
      } catch (err: any) {
        return { success: false, error: `Failed to load existing .hostmagic.json: ${err.message}` };
      }
    }

    // Otherwise detect services and generate .hostmagic.json
    try {
      const cleanDomain = suggestedDomain ? suggestedDomain.split(':')[0].toLowerCase() : undefined;
      const tld = cleanDomain?.split('.').pop() || 'test';
      const defaultName = cleanDomain
        ? cleanDomain.split('.')[0]
        : path.basename(resolvedPath).toLowerCase().replace(/[^a-z0-9-]/g, '-');

      const detected = await detectServices(resolvedPath, defaultName, tld);
      const services: ServiceConfig[] = [];
      const assignedPorts = new Set<number>();

      if (detected.length === 0) {
        const [assignedPort] = await allocateUniquePorts(1, Array.from(assignedPorts));
        const domain = cleanDomain || `${defaultName}.${tld}`;
        services.push({
          name: 'web',
          path: '.',
          type: 'frontend',
          domain,
          command: 'npm run dev',
          port: assignedPort,
        });
      } else {
        for (let i = 0; i < detected.length; i++) {
          const s = detected[i];
          const serviceDir = path.join(resolvedPath, s.relativePath);
          await checkAndCleanNextLock(serviceDir, true);

          const [assignedPort] = await allocateUniquePorts(1, Array.from(assignedPorts));
          assignedPorts.add(assignedPort);

          // If suggestedDomain is provided and this is frontend (or first service), use suggestedDomain
          const serviceDomain =
            cleanDomain && (s.type === 'frontend' || i === 0)
              ? cleanDomain
              : s.suggestedDomain;

          services.push({
            name: s.name,
            path: s.relativePath,
            type: s.type,
            domain: serviceDomain,
            command: s.detectedCommand,
            port: assignedPort,
          });
        }
      }

      const config: HostmagicConfig = {
        $schema: 'https://raw.githubusercontent.com/hostmagic/cli/main/schema.json',
        name: defaultName,
        tld,
        services,
      };

      await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
      await registerProjectInGlobalRegistry(config, resolvedPath);

      try {
        await syncHostsBlock(
          config.name,
          config.services.map((s) => s.domain)
        );
      } catch {}

      await this.startProjectByNameOrPath(config.name);
      return { success: true, project: defaultName, path: resolvedPath };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to initialize project' };
    }
  }

  public registerRoute(domain: string, targetPort: number): void {
    const cleanDomain = domain.toLowerCase().trim();
    this.routes.set(cleanDomain, targetPort);
  }

  public resolveTargetDomain(req: http.IncomingMessage): string | undefined {
    const rawUrl = req.url || '/';
    const referer = (req.headers.referer || '').toLowerCase();
    const origin = (req.headers.origin || '').toLowerCase();

    // 0. Correlate with active OAuth flow state parameter (RFC 6749)
    try {
      const parsedUrl = new URL(rawUrl, 'http://localhost');
      const state = parsedUrl.searchParams.get('state');
      if (state && this.oauthStateCache.has(state)) {
        const item = this.oauthStateCache.get(state)!;
        if (Date.now() - item.timestamp < 300000) {
          return item.domain;
        } else {
          this.oauthStateCache.delete(state);
        }
      }

      // Query parameter overrides (?project=abc or ?domain=xyz)
      const paramProj = parsedUrl.searchParams.get('project');
      if (paramProj && this.projects.has(paramProj)) {
        const p = this.projects.get(paramProj);
        if (p && p.routes.length > 0) return p.routes[0].domain;
      }
    } catch {}

    // 1. Check Referer or Origin headers
    for (const project of this.projects.values()) {
      for (const route of project.routes) {
        if (
          (referer && referer.includes(route.domain.toLowerCase())) ||
          (origin && origin.includes(route.domain.toLowerCase()))
        ) {
          return route.domain;
        }
      }
    }

    // 2. Intuit by most recent OAuth initiation origin
    if (this.lastOAuthDomain && this.routes.has(this.lastOAuthDomain.toLowerCase())) {
      return this.lastOAuthDomain;
    }

    // 2b. Intuit by most recently active domain visited by developer
    if (this.lastActiveDomain && this.routes.has(this.lastActiveDomain.toLowerCase())) {
      return this.lastActiveDomain;
    }

    // 3. Intuit by explicitly selected project or cookie target
    const cookieHeader = req.headers.cookie || '';
    const match = cookieHeader.match(/hostmagic_target=([^;]+)/);
    const cookieTarget = match ? match[1].trim() : undefined;
    const targetProjectName = cookieTarget || this.activeLocalhostTarget;
    if (targetProjectName && this.projects.has(targetProjectName)) {
      const p = this.projects.get(targetProjectName);
      if (p) {
        if (p.frontendPort) {
          const route = p.routes.find((r) => r.targetPort === p.frontendPort);
          if (route) return route.domain;
        }
        const frontTypeRoute = p.routes.find((r) => r.type === 'frontend');
        if (frontTypeRoute) return frontTypeRoute.domain;
        if (p.routes.length > 0) return p.routes[0].domain;
      }
    }

    // 4. Intuit by most recently active project browsed by developer
    if (this.lastActiveProject && this.projects.has(this.lastActiveProject)) {
      const p = this.projects.get(this.lastActiveProject);
      if (p) {
        if (p.frontendPort) {
          const route = p.routes.find((r) => r.targetPort === p.frontendPort);
          if (route) return route.domain;
        }
        const frontTypeRoute = p.routes.find((r) => r.type === 'frontend');
        if (frontTypeRoute) return frontTypeRoute.domain;
        if (p.routes.length > 0) return p.routes[0].domain;
      }
    }

    // 5. Default single active project domain
    return this.getDefaultProjectDomain();
  }

  private resolveLocalhostTarget(req: http.IncomingMessage): number | undefined {
    const rawUrl = req.url || '/';
    const referer = (req.headers.referer || '').toLowerCase();
    const origin = (req.headers.origin || '').toLowerCase();

    const getPortForProject = (p?: ProjectRegistration): number | undefined => {
      if (!p) return undefined;
      if (p.frontendPort) return p.frontendPort;
      const frontRoute = p.routes.find((r) => r.type === 'frontend');
      if (frontRoute) return frontRoute.targetPort;
      if (p.routes.length > 0) return p.routes[0].targetPort;
      return undefined;
    };

    // 0. Intuitive port or project query parameter (e.g. ?port=58993 or ?project=abogando)
    try {
      const parsedUrl = new URL(rawUrl, 'http://localhost');
      const paramPort = parsedUrl.searchParams.get('port');
      const paramProj = parsedUrl.searchParams.get('project');
      if (paramPort) {
        const portNum = parseInt(paramPort, 10);
        if (!isNaN(portNum)) return portNum;
      }
      if (paramProj && this.projects.has(paramProj)) {
        const p = this.projects.get(paramProj);
        const pPort = getPortForProject(p);
        if (pPort) return pPort;
      }
    } catch {
      // Ignored
    }

    // 1. Intuit by Referer / Origin header (from which domain the user clicked / redirected)
    for (const project of this.projects.values()) {
      for (const route of project.routes) {
        if (
          (referer && referer.includes(route.domain.toLowerCase())) ||
          (origin && origin.includes(route.domain.toLowerCase()))
        ) {
          const pPort = getPortForProject(project);
          if (pPort) return pPort;
        }
      }
    }

    // 2. Intuit by active OAuth initiation flow
    if (rawUrl.includes('/api/auth') || rawUrl.includes('/auth/callback')) {
      if (this.lastOAuthDomain) {
        for (const project of this.projects.values()) {
          if (
            project.routes.some(
              (r) => r.domain.toLowerCase() === this.lastOAuthDomain?.toLowerCase()
            )
          ) {
            const pPort = getPortForProject(project);
            if (pPort) return pPort;
          }
        }
      }
    }

    // 3. Check cookie override (hostmagic_target)
    const cookieHeader = req.headers.cookie || '';
    const match = cookieHeader.match(/hostmagic_target=([^;]+)/);
    const cookieTarget = match ? match[1].trim() : undefined;

    if (cookieTarget && this.projects.has(cookieTarget)) {
      const p = this.projects.get(cookieTarget);
      const pPort = getPortForProject(p);
      if (pPort) return pPort;
    }

    // 4. Check explicitly selected in-memory target
    if (this.activeLocalhostTarget && this.projects.has(this.activeLocalhostTarget)) {
      const p = this.projects.get(this.activeLocalhostTarget);
      const pPort = getPortForProject(p);
      if (pPort) return pPort;
    }

    // 5. Intuit by most recently active project (the one the developer was browsing in tabs)
    if (this.lastActiveProject && this.projects.has(this.lastActiveProject)) {
      const p = this.projects.get(this.lastActiveProject);
      const pPort = getPortForProject(p);
      if (pPort) return pPort;
    }

    // 6. If exactly 1 project is running
    const projectList = Array.from(this.projects.values());
    if (projectList.length === 1) {
      const pPort = getPortForProject(projectList[0]);
      if (pPort) return pPort;
    }

    return undefined;
  }

  private getDefaultProjectDomain(): string | undefined {
    for (const p of this.projects.values()) {
      if (p.frontendPort) {
        const frontendRoute = p.routes.find((r) => r.targetPort === p.frontendPort);
        if (frontendRoute) return frontendRoute.domain;
      }
      const frontTypeRoute = p.routes.find((r) => r.type === 'frontend');
      if (frontTypeRoute) return frontTypeRoute.domain;
      if (p.routes.length > 0) return p.routes[0].domain;
    }
    const firstDomain = this.routes.keys().next().value;
    return firstDomain || undefined;
  }

  private readJsonBody(req: http.IncomingMessage): Promise<any> {
    return new Promise((resolve, reject) => {
      let data = '';
      req.on('data', (chunk) => {
        data += chunk;
      });
      req.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
      req.on('error', reject);
    });
  }

  public renderGatewayHubHtml(): string {
    return this.renderSettingsDashboardHtml();
  }

  public renderSettingsDashboardHtml(): string {
    const allRoutes: Array<{
      domain: string;
      targetPort: number;
      projectName: string;
      serviceName: string;
      type: string;
    }> = [];

    for (const [pName, p] of this.projects.entries()) {
      for (const r of p.routes) {
        allRoutes.push({
          domain: r.domain,
          targetPort: r.targetPort,
          projectName: pName,
          serviceName: r.serviceName || r.domain.split('.')[0],
          type: r.type || (p.frontendPort === r.targetPort ? 'frontend' : 'custom'),
        });
      }
    }

    for (const [domain, port] of this.routes.entries()) {
      if (!allRoutes.some((r) => r.domain.toLowerCase() === domain.toLowerCase())) {
        allRoutes.push({
          domain,
          targetPort: port,
          projectName: 'standalone',
          serviceName: domain.split('.')[0],
          type: 'custom',
        });
      }
    }

    const initialJson = JSON.stringify(allRoutes).replace(/</g, '\\u003c');
    const projectCount = this.projects.size;
    const domainCount = allRoutes.length;

    const template = ReverseProxyServer.getDashboardTemplate();
    return template
      .replace(/\{\{INITIAL_JSON\}\}/g, initialJson)
      .replace(/\{\{DOMAIN_COUNT\}\}/g, String(domainCount))
      .replace(/\{\{PROJECT_COUNT\}\}/g, String(projectCount));
  }

  public static getDefaultDashboardTemplate(): string {
    return getDefaultDashboardTemplate();
  }

  public async renderNotFoundHtml(rawHost: string): Promise<string> {
    const cleanHost = (rawHost || '').split(':')[0].toLowerCase();

    let matchedProject: { name: string; path?: string; tld?: string } | undefined;
    try {
      const knownProjects = await getKnownProjects();
      matchedProject = knownProjects.find((p) => {
        if (p.services && p.services.some((s) => s.domain?.toLowerCase() === cleanHost)) {
          return true;
        }
        const baseName = cleanHost.split('.')[0];
        if (p.name && p.name.toLowerCase() === baseName) {
          return true;
        }
        const tld = p.tld || 'test';
        if (cleanHost === `${p.name?.toLowerCase()}.${tld}`) {
          return true;
        }
        return false;
      });
    } catch {}

    const safeHost = escapeHtmlText(cleanHost);
    const safeProjectName = matchedProject?.name ? escapeHtmlText(matchedProject.name) : '';

    const primaryIdeIds = ['antigravity', 'claude', 'codex', 'vscode', 'cursor', 'terminal'];
    const primaryIdes = SUPPORTED_IDES.filter((i) => primaryIdeIds.includes(i.id));
    const moreIdes = SUPPORTED_IDES.filter((i) => !primaryIdeIds.includes(i.id));

    const renderIdeButton = (ide: IdeDefinition, variantClass: string): string => `
        <button type="button" class="btn-ide ${variantClass} ide-item" data-search="${ide.name.toLowerCase()}" onclick="openInIde('${ide.id}', '${safeProjectName}', '${safeHost}')" title="${ide.name}">
          <span>${ide.name}</span>
          <span aria-hidden="true" style="font-family: 'IBM Plex Mono', monospace; font-size: 11px;">&rarr;</span>
        </button>`;

    const primaryButtonsHtml = primaryIdes.map((ide) => renderIdeButton(ide, 'primary-ide')).join('');
    const moreButtonsHtml = moreIdes.map((ide) => renderIdeButton(ide, 'more-ide-item')).join('');

    return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hostmagic - ${matchedProject ? 'Route Inactive' : 'Host Not Found'}</title>
  <link rel="manifest" href="/__hostmagic/manifest.json" />
  ${getFaviconHtmlLinks()}
  <meta name="theme-color" content="#f4f3ee" id="metaThemeColor" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <meta name="apple-mobile-web-app-title" content="Hostmagic" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=Schibsted+Grotesk:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    :root, [data-theme="light"] {
      --bg: #f4f3ee;
      --surface: #ffffff;
      --surface-alt: #ebe9e1;
      --surface-hover: #e5e2d8;
      --control-bg: #ffffff;
      --ink: #0a0a0a;
      --ink-secondary: #4a4a45;
      --ink-muted: #66665f;
      --border-strong: #66665f;
      --border-rule: #d3d0c5;
      --border-hover: #0a0a0a;
      --accent: #d93200;
      --accent-hover: #b82a00;
      --primary-bg: #0a0a0a;
      --primary-ink: #ffffff;
      --primary-hover: #262624;
      --warn-bg: #fef3c7;
      --warn-ink: #78350f;
      --warn-border: #9a5200;
      --red-bg: #fee2e2;
      --red-ink: #7f1d1d;
      --red-border: #c81e1e;
      --green-bg: #dcfce7;
      --green-ink: #0a4a24;
      --green-border: #0e6b3a;
      --info-bg: #e7efff;
      --info-ink: #0c3b99;
      --info-border: #1442a6;
    }
    [data-theme="dark"] {
      --bg: #2a2a2a;
      --surface: #0b0b0a;
      --surface-alt: #111110;
      --surface-hover: #1c1c1a;
      --control-bg: #121211;
      --ink: #f4f3ee;
      --ink-secondary: #c2c0b6;
      --ink-muted: #9f9c92;
      --border-strong: #161616;
      --border-rule: #161616;
      --border-hover: #2c2c29;
      --accent: #d93200;
      --accent-hover: #c02c00;
      --primary-bg: #f4f3ee;
      --primary-ink: #0a0a0a;
      --primary-hover: #dcdad0;
      --warn-bg: #261d09;
      --warn-ink: #fcd34d;
      --warn-border: #855b10;
      --red-bg: #2c1010;
      --red-ink: #fca5a5;
      --red-border: #f85149;
      --green-bg: #0c2617;
      --green-ink: #6ee79d;
      --green-border: #1e5c3a;
      --info-bg: #101b2e;
      --info-ink: #8bb8ff;
      --info-border: #3869c9;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Schibsted Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background-color: var(--bg);
      color: var(--ink);
      min-height: 100dvh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      line-height: 1.45;
    }
    .card {
      background: var(--surface);
      border: 2px solid var(--border-strong);
      border-radius: 0;
      max-width: 600px;
      width: 100%;
      text-align: left;
    }
    .masthead {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 24px;
      border-bottom: 2px solid var(--border-strong);
      background: var(--surface);
      flex-wrap: wrap;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: -0.02em;
      color: var(--ink);
    }
    .brand-logo {
      width: 26px;
      height: 26px;
      object-fit: cover;
      display: block;
      border: 1.5px solid var(--border-strong);
      border-radius: 0;
    }
    .masthead-right {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .theme-btn {
      height: 28px;
      padding: 0 9px;
      background: var(--control-bg);
      color: var(--ink-secondary);
      border: 1px solid var(--border-strong);
      border-radius: 0;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .theme-btn:hover {
      background: var(--surface-hover);
      border-color: var(--border-hover);
      color: var(--ink);
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 3px 9px;
      font-family: 'IBM Plex Mono', monospace;
      font-size: 11px;
      font-weight: 700;
      border-radius: 0;
    }
    .badge.inactive {
      background: var(--warn-bg);
      color: var(--warn-ink);
      border: 1px solid var(--warn-border);
    }
    .badge.not-found {
      background: var(--red-bg);
      color: var(--red-ink);
      border: 1px solid var(--red-border);
    }
    .badge-dot {
      width: 6px;
      height: 6px;
      background: currentColor;
      display: inline-block;
    }
    .card-body {
      padding: 26px 24px 28px;
    }
    .host-header {
      font-family: 'IBM Plex Mono', monospace;
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: var(--ink);
      word-break: break-all;
      margin-bottom: 10px;
    }
    .desc {
      font-size: 14px;
      line-height: 1.5;
      color: var(--ink-secondary);
      margin-bottom: 22px;
    }
    .desc strong {
      color: var(--ink);
    }
    .project-pill {
      font-family: 'IBM Plex Mono', monospace;
      background: var(--surface-alt);
      border: 1px solid var(--border-strong);
      padding: 1px 6px;
      color: var(--ink);
      font-weight: 600;
      font-size: 13px;
    }
    .actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      height: 42px;
      padding: 0 18px;
      font-family: inherit;
      font-size: 14px;
      font-weight: 700;
      text-decoration: none;
      border: 1.5px solid var(--border-strong);
      border-radius: 0;
      cursor: pointer;
      transition: background-color 0.12s ease, border-color 0.12s ease;
      width: 100%;
    }
    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }
    .btn-primary:hover:not(:disabled) {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
    }
    .btn-secondary {
      background: var(--control-bg);
      color: var(--ink);
      border-color: var(--border-strong);
      font-weight: 600;
    }
    .btn-secondary:hover:not(:disabled) {
      background: var(--surface-hover);
      border-color: var(--border-hover);
    }
    .btn-ghost {
      background: transparent;
      border-color: var(--border-rule);
      color: var(--ink-secondary);
      font-size: 13px;
      font-weight: 600;
      height: 36px;
    }
    .btn-ghost:hover {
      background: var(--surface-hover);
      border-color: var(--border-hover);
      color: var(--ink);
    }
    .status-alert {
      margin-top: 16px;
      padding: 12px 14px;
      font-size: 13px;
      line-height: 1.4;
      display: flex;
      align-items: center;
      gap: 10px;
      border: 1.5px solid var(--border-strong);
      border-left: 5px solid transparent;
      background: var(--surface-alt);
      color: var(--ink);
    }
    .status-alert.info {
      border-left-color: var(--info-border);
      color: var(--info-ink);
      background: var(--info-bg);
    }
    .status-alert.success {
      border-left-color: var(--green-border);
      color: var(--green-ink);
      background: var(--green-bg);
    }
    .status-alert.error {
      border-left-color: var(--red-border);
      color: var(--red-ink);
      background: var(--red-bg);
    }
    .spinner {
      width: 15px;
      height: 15px;
      border: 2px solid var(--border-rule);
      border-top-color: currentColor;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      flex-shrink: 0;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    .icon {
      width: 15px;
      height: 15px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
      flex-shrink: 0;
    }
    .ide-section {
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--border-strong);
    }
    .ide-section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 12px;
    }
    .ide-section-title {
      font-size: 13px;
      font-weight: 800;
      color: var(--ink);
      display: flex;
      align-items: center;
      gap: 7px;
      white-space: nowrap;
    }
    .ide-search-wrap {
      position: relative;
      display: flex;
      align-items: center;
      flex: 1;
      max-width: 220px;
      min-width: 140px;
    }
    .ide-search-icon {
      position: absolute;
      left: 9px;
      pointer-events: none;
      color: var(--ink-muted);
    }
    .ide-search-input {
      width: 100%;
      height: 32px;
      background: var(--control-bg);
      border: 1.5px solid var(--border-strong);
      border-radius: 0;
      color: var(--ink);
      font-family: inherit;
      font-size: 12.5px;
      padding: 0 10px 0 28px;
      outline: none;
    }
    .ide-search-input::placeholder {
      color: var(--ink-muted);
    }
    .ide-search-input:focus {
      outline: 2px solid var(--accent);
      outline-offset: -1px;
    }
    .ide-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      border-top: 1px solid var(--border-strong);
      border-left: 1px solid var(--border-strong);
    }
    @media (max-width: 520px) {
      body { padding: 16px; }
      .masthead, .card-body { padding-left: 16px; padding-right: 16px; }
      .ide-section-header { flex-direction: column; align-items: flex-start; gap: 8px; }
      .ide-search-wrap { width: 100%; max-width: none; }
      .ide-grid { grid-template-columns: 1fr; }
    }
    .btn-ide {
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      height: 38px;
      padding: 0 12px;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      color: var(--ink);
      background: var(--control-bg);
      border: none;
      border-right: 1px solid var(--border-strong);
      border-bottom: 1px solid var(--border-strong);
      border-radius: 0;
      cursor: pointer;
      text-align: left;
      width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      transition: background-color 0.1s ease, color 0.1s ease;
    }
    .btn-ide:hover:not(:disabled) {
      background: var(--ink);
      color: var(--bg);
    }
    .btn-ide.primary-ide {
      font-weight: 700;
    }
    .ide-toggle-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      background: var(--surface-alt);
      border: 1.5px solid var(--border-strong);
      border-radius: 0;
      padding: 9px 12px;
      color: var(--ink);
      font-size: 12px;
      font-weight: 700;
      font-family: 'IBM Plex Mono', monospace;
      cursor: pointer;
      margin-top: 10px;
    }
    .ide-toggle-btn:hover {
      background: var(--surface-hover);
      border-color: var(--border-hover);
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="masthead">
      <div class="brand">
        <img class="brand-logo" src="${getLogoDataUri()}" alt="Hostmagic Logo" onerror="this.onerror=null; this.src='/__hostmagic/magichost.webp';" />
        <span>Hostmagic Gateway</span>
      </div>
      <div class="masthead-right">
        <button type="button" class="theme-btn" id="themeSwitchBtn" onclick="toggleGatewayTheme()">Dark</button>
        ${
          matchedProject
            ? `<div class="badge inactive"><span class="badge-dot"></span>Route Inactive</div>`
            : `<div class="badge not-found"><span class="badge-dot"></span>Host Not Found</div>`
        }
      </div>
    </div>

    <div class="card-body">
      <h1 class="host-header">${safeHost}</h1>

      <p class="desc">
        ${
          matchedProject
            ? `This route belongs to project <span class="project-pill">${safeProjectName}</span>, but the development service is not currently running.`
            : `No active local service is currently configured for <strong>${safeHost}</strong>.`
        }
      </p>

      <div class="actions">
        ${
          matchedProject
            ? `<button id="btnStart" class="btn btn-primary" onclick="startRoute('${safeProjectName}')">
                <svg class="icon" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                Start ${safeProjectName}
              </button>
              <button id="btnInit" class="btn btn-secondary" onclick="initFolder('${safeHost}')">
                <svg class="icon" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                Initialize / Link Folder (hm init)
              </button>`
            : `<button id="btnInit" class="btn btn-primary" onclick="initFolder('${safeHost}')">
                <svg class="icon" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                Initialize Project Folder (hm init)
              </button>`
        }
        <a href="http://${HOSTMAGIC_SETTINGS_DOMAIN}" class="btn btn-ghost">
          Open Hostmagic Settings Hub
        </a>
      </div>

      <div class="ide-section">
        <div class="ide-section-header">
          <div class="ide-section-title">
            <svg class="icon" viewBox="0 0 24 24" width="14" height="14"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
            <span>IDE / Terminal</span>
          </div>
          <div class="ide-search-wrap">
            <svg class="ide-search-icon" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input
              type="text"
              id="ideSearchInput"
              class="ide-search-input"
              placeholder="Search IDE..."
              oninput="filterIdes()"
              autocomplete="off"
              spellcheck="false"
            />
          </div>
        </div>

        <div id="primaryIdeGrid" class="ide-grid">
          ${primaryButtonsHtml}
        </div>

        <button type="button" id="allIdesToggleBtn" class="ide-toggle-btn" onclick="toggleAllIdes()">
          <span>More IDEs &amp; Editors (${moreIdes.length}+)</span>
          <span id="allIdesToggleIcon">&#9662;</span>
        </button>

        <div id="allIdesContainer" style="display: none; margin-top: 10px;">
          <div class="ide-grid">
            ${moreButtonsHtml}
          </div>
        </div>

        <div id="noIdesMatch" style="display: none; padding: 16px 12px; text-align: center; color: var(--ink-muted); font-size: 12.5px; font-family: 'IBM Plex Mono', monospace;">
          No IDE matching search query.
        </div>
      </div>

      <div id="statusAlert" class="status-alert" style="display: none;"></div>
    </div>
  </div>

  <script>
    (function initGatewayTheme() {
      var saved = null;
      try { saved = localStorage.getItem('hostmagic_theme'); } catch (e) {}
      var t = saved === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', t);
      var btn = document.getElementById('themeSwitchBtn');
      if (btn) btn.textContent = t === 'dark' ? 'Light' : 'Dark';
      var meta = document.getElementById('metaThemeColor');
      if (meta) meta.setAttribute('content', t === 'dark' ? '#2a2a2a' : '#f4f3ee');
    })();

    function toggleGatewayTheme() {
      var curr = document.documentElement.getAttribute('data-theme') || 'light';
      var next = curr === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('hostmagic_theme', next); } catch (e) {}
      var btn = document.getElementById('themeSwitchBtn');
      if (btn) btn.textContent = next === 'dark' ? 'Light' : 'Dark';
      var meta = document.getElementById('metaThemeColor');
      if (meta) meta.setAttribute('content', next === 'dark' ? '#2a2a2a' : '#f4f3ee');
    }

    const statusAlert = document.getElementById('statusAlert');
    const btnStart = document.getElementById('btnStart');
    const btnInit = document.getElementById('btnInit');

    function setButtonsDisabled(disabled) {
      if (btnStart) btnStart.disabled = disabled;
      if (btnInit) btnInit.disabled = disabled;
    }

    function showStatus(message, type, showSpinner = true) {
      if (!statusAlert) return;
      statusAlert.style.display = 'flex';
      statusAlert.className = 'status-alert ' + type;
      statusAlert.innerHTML = (showSpinner ? '<div class="spinner"></div>' : '') + '<div>' + message + '</div>';
    }

    function hideStatus() {
      if (!statusAlert) return;
      statusAlert.style.display = 'none';
      statusAlert.innerHTML = '';
    }

    async function startRoute(projectName) {
      setButtonsDisabled(true);
      showStatus('Starting services for <strong>' + projectName + '</strong>...', 'info', true);
      
      try {
        const res = await fetch('/__hostmagic/api/projects/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: projectName })
        });
        const data = await res.json();
        
        if (res.ok && data.success) {
          showStatus('Services started! Connecting to route...', 'success', true);
          
          let attempts = 0;
          const maxAttempts = 20;
          const checkInterval = setInterval(async () => {
            attempts++;
            try {
              const ping = await fetch(window.location.href, { cache: 'no-store' });
              if (ping.status !== 404 && ping.status !== 502 && ping.status !== 503) {
                clearInterval(checkInterval);
                window.location.reload();
                return;
              }
            } catch {}
            if (attempts >= maxAttempts) {
              clearInterval(checkInterval);
              window.location.reload();
            }
          }, 600);
        } else {
          setButtonsDisabled(false);
          showStatus('Failed to start project: ' + (data.error || 'Unknown error'), 'error', false);
        }
      } catch (err) {
        setButtonsDisabled(false);
        showStatus('Error communicating with gateway: ' + err.message, 'error', false);
      }
    }

    async function openInIde(ideId, projectName, domain) {
      showStatus('Opening in <strong>' + ideId + '</strong>...', 'info', true);
      try {
        const res = await fetch('/__hostmagic/api/projects/open-ide', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ide: ideId, name: projectName, domain: domain })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          showStatus(data.message || 'Opened project in ' + ideId + '!', 'success', false);
          setTimeout(() => {
            hideStatus();
          }, 4500);
        } else if (data.needPath) {
          showStatus('Project folder not linked yet. Select project directory to link and open...', 'info', true);
          await initFolderAndOpen(domain, ideId);
        } else {
          showStatus('Could not open: ' + (data.error || data.message || 'Unknown error'), 'error', false);
        }
      } catch (err) {
        showStatus('Error communicating with gateway: ' + err.message, 'error', false);
      }
    }

    async function initFolderAndOpen(domain, ideId) {
      try {
        const res = await fetch('/__hostmagic/api/projects/init-folder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: domain })
        });
        const data = await res.json();
        if (data.cancelled) {
          hideStatus();
          return;
        }
        if (res.ok && data.success) {
          showStatus('Folder linked! Launching <strong>' + ideId + '</strong>...', 'info', true);
          await openInIde(ideId, data.project || '', domain);
        } else {
          showStatus('Folder selection failed: ' + (data.error || 'Unknown error'), 'error', false);
        }
      } catch (err) {
        showStatus('Error during folder initialization: ' + err.message, 'error', false);
      }
    }

    function toggleAllIdes() {
      const container = document.getElementById('allIdesContainer');
      const toggleIcon = document.getElementById('allIdesToggleIcon');
      if (!container) return;
      const isHidden = container.style.display === 'none';
      container.style.display = isHidden ? 'block' : 'none';
      if (toggleIcon) toggleIcon.textContent = isHidden ? '▴' : '▾';
    }

    function filterIdes() {
      const input = document.getElementById('ideSearchInput');
      const query = (input?.value || '').toLowerCase().trim();
      const primaryGrid = document.getElementById('primaryIdeGrid');
      const allContainer = document.getElementById('allIdesContainer');
      const toggleBtn = document.getElementById('allIdesToggleBtn');
      const noMatch = document.getElementById('noIdesMatch');

      const primaryItems = primaryGrid ? primaryGrid.querySelectorAll('.ide-item') : [];
      const moreItems = allContainer ? allContainer.querySelectorAll('.ide-item') : [];

      if (!query) {
        primaryItems.forEach(el => el.style.display = 'inline-flex');
        moreItems.forEach(el => el.style.display = 'inline-flex');
        if (toggleBtn) toggleBtn.style.display = 'flex';
        const toggleIcon = document.getElementById('allIdesToggleIcon');
        if (toggleIcon && toggleIcon.textContent === '▾') {
          if (allContainer) allContainer.style.display = 'none';
        } else {
          if (allContainer) allContainer.style.display = 'block';
        }
        if (noMatch) noMatch.style.display = 'none';
        return;
      }

      if (toggleBtn) toggleBtn.style.display = 'none';
      if (allContainer) allContainer.style.display = 'block';

      let visibleCount = 0;
      primaryItems.forEach(el => {
        const searchTerms = (el.getAttribute('data-search') || '') + ' ' + (el.textContent || '').toLowerCase();
        const match = searchTerms.includes(query);
        el.style.display = match ? 'inline-flex' : 'none';
        if (match) visibleCount++;
      });

      moreItems.forEach(el => {
        const searchTerms = (el.getAttribute('data-search') || '') + ' ' + (el.textContent || '').toLowerCase();
        const match = searchTerms.includes(query);
        el.style.display = match ? 'inline-flex' : 'none';
        if (match) visibleCount++;
      });

      if (noMatch) {
        noMatch.style.display = visibleCount === 0 ? 'block' : 'none';
      }
    }

    async function initFolder(domain) {
      setButtonsDisabled(true);
      showStatus('Opening folder picker... Select project directory', 'info', true);
      
      try {
        const res = await fetch('/__hostmagic/api/projects/init-folder', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: domain })
        });
        const data = await res.json();
        
        if (data.cancelled) {
          setButtonsDisabled(false);
          hideStatus();
          return;
        }

        if (res.ok && data.success) {
          showStatus('Initialized project <strong>' + (data.project || '') + '</strong>! Starting services...', 'success', true);
          setTimeout(() => {
            window.location.reload();
          }, 1800);
        } else {
          setButtonsDisabled(false);
          showStatus('Initialization failed: ' + (data.error || 'Unknown error'), 'error', false);
        }
      } catch (err) {
        setButtonsDisabled(false);
        showStatus('Error during folder initialization: ' + err.message, 'error', false);
      }
    }

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/__hostmagic/sw.js', { scope: '/' }).catch(() => {});
      });
    }
  </script>
</body>
</html>`;
  }

  public async start(port: number = 80, oauthPort: number = 3000): Promise<void> {
    this.listeningPort = port;
    this.oauthPort = oauthPort;

    // 1. Start primary reverse proxy (default: port 80)
    await new Promise<void>((resolve, reject) => {
      this.server.listen(port, '0.0.0.0', () => {
        resolve();
      });

      this.server.on('error', (err: any) => {
        if (err.code === 'EADDRINUSE') {
          reject(
            new Error(
              `Port ${port} is already in use by another application. ` +
              `Ensure no other web server (such as IIS, Apache or Skype) is using port ${port}.`
            )
          );
        } else if (err.code === 'EACCES' || err.code === 'EPERM') {
          const isUnix = process.platform === 'darwin' || process.platform === 'linux';
          const hint = isUnix
            ? `\n👉 On Linux and macOS, binding to port ${port} requires elevated privileges.\n` +
              `   Run with sudo: sudo hm dev (or sudo hostmagic dev)\n` +
              (process.platform === 'linux'
                ? `   Or allow Node to bind privileged ports without sudo:\n` +
                  `   sudo setcap 'cap_net_bind_service=+ep' $(which node)\n`
                : '')
            : '';
          reject(
            new Error(`Permission denied binding to port ${port}.${hint}`)
          );
        } else {
          reject(err);
        }
      });
    });

    // 2. Start auxiliary OAuth Callback Bridge (default: port 3000) to catch localhost:3000 redirects
    if (oauthPort && oauthPort !== port) {
      this.oauthBridgeServer = http.createServer(this.oauthBridgeRequestHandler);
      this.oauthBridgeServer.on('upgrade', this.upgradeHandler);

      await new Promise<void>((resolve) => {
        this.oauthBridgeServer!.listen(oauthPort, '0.0.0.0', () => {
          resolve();
        });

        this.oauthBridgeServer!.on('error', (err: any) => {
          // If port 3000 is occupied, don't crash the main gateway - just disable the auxiliary bridge
          if (err.code === 'EADDRINUSE') {
            this.oauthBridgeServer = undefined;
          }
          resolve();
        });
      });
    }
  }

  public async stop(): Promise<void> {
    for (const manager of this.projectProcessManagers.values()) {
      await manager.stopAll().catch(() => {});
    }
    this.projectProcessManagers.clear();

    return new Promise((resolve) => {
      this.proxy.close();
      if (this.oauthBridgeServer) {
        try {
          this.oauthBridgeServer.close(() => {});
        } catch {}
        this.oauthBridgeServer = undefined;
      }
      this.server.close(() => {
        resolve();
      });
    });
  }

  // --- Static Gateway Discovery and Client Helpers ---

  public static async isGatewayRunning(port: number = 80): Promise<boolean> {
    return new Promise((resolve) => {
      const req = http.get(
        `http://127.0.0.1:${port}/__hostmagic/status`,
        { timeout: 600 },
        (res) => {
          if (res.statusCode === 200) {
            let data = '';
            res.on('data', (c) => (data += c));
            res.on('end', () => {
              try {
                const parsed = JSON.parse(data);
                resolve(parsed?.hostmagic === true);
              } catch {
                resolve(false);
              }
            });
          } else {
            resolve(false);
          }
        }
      );

      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });
    });
  }

  public static async registerWithGateway(
    port: number = 80,
    project: ProjectRegistration
  ): Promise<boolean> {
    return new Promise((resolve) => {
      const payload = JSON.stringify(project);
      const req = http.request(
        `http://127.0.0.1:${port}/__hostmagic/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
          },
          timeout: 2000,
        },
        (res) => {
          resolve(res.statusCode === 200);
        }
      );

      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });

      req.write(payload);
      req.end();
    });
  }

  public static async unregisterFromGateway(
    port: number = 80,
    projectName: string
  ): Promise<boolean> {
    return new Promise((resolve) => {
      const payload = JSON.stringify({ name: projectName });
      const req = http.request(
        `http://127.0.0.1:${port}/__hostmagic/unregister`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(payload),
          },
          timeout: 2000,
        },
        (res) => {
          resolve(res.statusCode === 200);
        }
      );

      req.on('error', () => resolve(false));
      req.on('timeout', () => {
        req.destroy();
        resolve(false);
      });

      req.write(payload);
      req.end();
    });
  }
}

