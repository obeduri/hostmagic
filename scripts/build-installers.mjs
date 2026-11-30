#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;

const TARGETS = [
  { id: 'windows-x64', bunTarget: 'bun-windows-x64', os: 'windows', arch: 'x64', ext: '.exe', archiveExt: 'zip' },
  { id: 'darwin-arm64', bunTarget: 'bun-darwin-arm64', os: 'darwin', arch: 'arm64', ext: '', archiveExt: 'tar.gz' },
  { id: 'darwin-x64', bunTarget: 'bun-darwin-x64', os: 'darwin', arch: 'x64', ext: '', archiveExt: 'tar.gz' },
  { id: 'linux-x64', bunTarget: 'bun-linux-x64', os: 'linux', arch: 'x64', ext: '', archiveExt: 'tar.gz' },
  { id: 'linux-arm64', bunTarget: 'bun-linux-arm64', os: 'linux', arch: 'arm64', ext: '', archiveExt: 'tar.gz' },
];

function parseCliOptions(argv) {
  const opts = {
    targets: [],
    currentOnly: false,
    outDir: path.join(ROOT, 'dist', 'installers'),
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--current') {
      opts.currentOnly = true;
    } else if (arg.startsWith('--target=')) {
      opts.targets.push(...arg.slice('--target='.length).split(',').map((s) => s.trim()).filter(Boolean));
    } else if (arg === '--target' && argv[i + 1]) {
      opts.targets.push(...argv[++i].split(',').map((s) => s.trim()).filter(Boolean));
    } else if (arg.startsWith('--out=')) {
      opts.outDir = path.resolve(ROOT, arg.slice('--out='.length));
    } else if (arg === '--out' && argv[i + 1]) {
      opts.outDir = path.resolve(ROOT, argv[++i]);
    }
  }
  return opts;
}

function resolveCurrentTargetId() {
  const os = process.platform === 'win32' ? 'windows' : process.platform === 'darwin' ? 'darwin' : 'linux';
  const arch = process.arch === 'arm64' ? 'arm64' : 'x64';
  return `${os}-${arch}`;
}

function selectTargets(opts) {
  if (opts.currentOnly) {
    const currentId = resolveCurrentTargetId();
    const matched = TARGETS.find((t) => t.id === currentId);
    if (!matched) {
      throw new Error(`Unsupported current host target: ${currentId}`);
    }
    return [matched];
  }
  if (opts.targets.length > 0) {
    return opts.targets.map((id) => {
      const matched = TARGETS.find((t) => t.id === id);
      if (!matched) {
        throw new Error(`Unknown target "${id}". Supported: ${TARGETS.map((t) => t.id).join(', ')}`);
      }
      return matched;
    });
  }
  return TARGETS;
}

function extractFaviconIco(destPath) {
  const logoTs = fs.readFileSync(path.join(ROOT, 'src', 'core', 'logo-base64.ts'), 'utf8');
  const match = logoTs.match(/HOSTMAGIC_FAVICON_ICO_BASE64\s*=\s*'([^']+)'/);
  if (!match) {
    throw new Error('Could not locate HOSTMAGIC_FAVICON_ICO_BASE64 in src/core/logo-base64.ts');
  }
  fs.writeFileSync(destPath, Buffer.from(match[1], 'base64'));
}

function sha256File(filePath) {
  const hash = createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

function copyIfExists(src, dest) {
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
}

function packageArchive(stageDir, archivePath, target) {
  if (fs.existsSync(archivePath)) {
    fs.unlinkSync(archivePath);
  }
  const files = fs.readdirSync(stageDir);
  if (target.archiveExt === 'zip') {
    if (process.platform === 'win32') {
      execFileSync('tar', ['-a', '-cf', archivePath, '-C', stageDir, ...files], { stdio: 'inherit' });
    } else {
      execFileSync('zip', ['-r', '-q', archivePath, ...files], { cwd: stageDir, stdio: 'inherit' });
    }
  } else {
    execFileSync('tar', ['-czf', archivePath, '-C', stageDir, ...files], { stdio: 'inherit' });
  }
}

function buildTarget(target, outDir, icoPath) {
  const stageDir = path.join(outDir, 'stage', target.id);
  fs.rmSync(stageDir, { recursive: true, force: true });
  fs.mkdirSync(stageDir, { recursive: true });

  const binPath = path.join(stageDir, `hostmagic${target.ext}`);
  const bunArgs = [
    'build',
    '--compile',
    `--target=${target.bunTarget}`,
    '--minify',
    '--sourcemap',
    path.join(ROOT, 'src', 'cli.ts'),
    '--outfile',
    binPath,
  ];

  if (target.os === 'windows') {
    const winVer = `${VERSION.split('-')[0]}.0`;
    bunArgs.push(
      `--windows-icon=${icoPath}`,
      '--windows-title=Hostmagic Gateway',
      '--windows-publisher=Hostmagic',
      `--windows-version=${winVer}`,
      '--windows-description=Local fullstack .test routing and OAuth 2.0 gateway'
    );
  }

  console.log(`\n[build-installers] Compiling ${target.id} (${target.bunTarget})...`);
  execFileSync('bun', bunArgs, { cwd: ROOT, stdio: 'inherit' });

  // Copy shared package docs & assets into target stage
  copyIfExists(path.join(ROOT, 'LICENSE'), path.join(stageDir, 'LICENSE'));
  copyIfExists(path.join(ROOT, 'README.md'), path.join(stageDir, 'README.md'));
  copyIfExists(path.join(ROOT, 'magichost.webp'), path.join(stageDir, 'magichost.webp'));

  if (target.os === 'windows') {
    fs.copyFileSync(icoPath, path.join(stageDir, 'hostmagic.ico'));
    copyIfExists(path.join(ROOT, 'installers', 'windows', 'install.ps1'), path.join(stageDir, 'install.ps1'));
    copyIfExists(path.join(ROOT, 'installers', 'windows', 'uninstall.ps1'), path.join(stageDir, 'uninstall.ps1'));
    copyIfExists(path.join(ROOT, 'installers', 'windows', 'install.cmd'), path.join(stageDir, 'install.cmd'));
  } else {
    copyIfExists(path.join(ROOT, 'installers', 'unix', 'install.sh'), path.join(stageDir, 'install.sh'));
    copyIfExists(path.join(ROOT, 'installers', 'unix', 'uninstall.sh'), path.join(stageDir, 'uninstall.sh'));
    if (process.platform !== 'win32') {
      fs.chmodSync(binPath, 0o755);
      for (const shName of ['install.sh', 'uninstall.sh']) {
        const shPath = path.join(stageDir, shName);
        if (fs.existsSync(shPath)) fs.chmodSync(shPath, 0o755);
      }
    }
  }

  const archiveName = `hostmagic-v${VERSION}-${target.id}.${target.archiveExt}`;
  const archivePath = path.join(outDir, archiveName);
  packageArchive(stageDir, archivePath, target);

  return { archiveName, archivePath, stageDir };
}

function main() {
  const opts = parseCliOptions(process.argv.slice(2));
  const selectedTargets = selectTargets(opts);

  fs.mkdirSync(opts.outDir, { recursive: true });
  const stageRoot = path.join(opts.outDir, 'stage');
  fs.mkdirSync(stageRoot, { recursive: true });

  const icoPath = path.join(stageRoot, 'hostmagic.ico');
  extractFaviconIco(icoPath);

  const builtArtifacts = [];
  for (const target of selectedTargets) {
    builtArtifacts.push(buildTarget(target, opts.outDir, icoPath));
  }

  // Publish standalone installer scripts cleanly beside archives
  const scriptPairs = [
    [path.join(ROOT, 'installers', 'windows', 'install.ps1'), path.join(opts.outDir, 'install.ps1')],
    [path.join(ROOT, 'installers', 'windows', 'uninstall.ps1'), path.join(opts.outDir, 'uninstall.ps1')],
    [path.join(ROOT, 'installers', 'unix', 'install.sh'), path.join(opts.outDir, 'install.sh')],
    [path.join(ROOT, 'installers', 'unix', 'uninstall.sh'), path.join(opts.outDir, 'uninstall.sh')],
  ];
  for (const [src, dest] of scriptPairs) {
    copyIfExists(src, dest);
  }

  const checksumFiles = [
    ...builtArtifacts.map((a) => a.archiveName),
    ...scriptPairs.filter(([, dest]) => fs.existsSync(dest)).map(([, dest]) => path.basename(dest)),
  ];

  const checksumLines = checksumFiles.map((fileName) => {
    const hex = sha256File(path.join(opts.outDir, fileName));
    return `${hex}  ${fileName}`;
  });
  fs.writeFileSync(path.join(opts.outDir, 'checksums-sha256.txt'), `${checksumLines.join('\n')}\n`, 'utf8');

  console.log(`\n[build-installers] Built ${builtArtifacts.length} target(s) in ${opts.outDir}`);
  for (const line of checksumLines) {
    console.log(`  ${line}`);
  }
}

main();
