// Builds the Octapu System program for the computer it runs on, using only Node and free tools:
//   node _Dashboard/dev/build.js
// Windows: dist/Octapu-System-<version>-windows-x64/ (Octapu.exe and app/), a .zip of it, and an
//          installer if Inno Setup is installed (packaging/windows/octapu.iss).
// Linux:   dist/Octapu-System-<version>-linux-x64/ (octapu and app/), a .tar.gz of it, and a .deb
//          for Ubuntu, Mint and other Debian-based systems if dpkg-deb is there.
// The program is Node's own, with sea-main.js built in (single executable applications), and
// the app's files beside it. postject, which builds it in, is fetched by npx at build time and
// never ships. Builds for each system are made on that system (see packaging/release.yml).
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const DASHBOARD_DIR = path.resolve(__dirname, '..');
const PACKAGING_DIR = path.join(DASHBOARD_DIR, 'packaging');
const DIST_DIR = path.join(DASHBOARD_DIR, 'dist');
const VERSION = fs.readFileSync(path.join(DASHBOARD_DIR, 'server.js'), 'utf8').match(/const VERSION = '([^']+)'/)[1];
const PLATFORM = { win32: 'windows', linux: 'linux', darwin: 'macos' }[process.platform] || process.platform;
const ARCH = process.arch;
const NAME = `Octapu-System-${VERSION}-${PLATFORM}-${ARCH}`;
const PROGRAM = process.platform === 'win32' ? 'Octapu.exe' : 'octapu';
// The marker Node looks for in its own program to find a built-in script.
const SEA_FUSE = 'NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2';

// The app's files: everything in _Dashboard except what's only for building and testing.
const LEAVE_OUT = new Set(['dev', 'test', 'dist', 'packaging', 'node_modules', 'sea-main.js']);
const LEAVE_OUT_FILES = [/-change\..+\.log$/i, /\.sync-conflict-/i];

function copyApp(from, to, top = true) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (top && LEAVE_OUT.has(entry.name)) continue;
    if (LEAVE_OUT_FILES.some((rule) => rule.test(entry.name))) continue;
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) copyApp(source, target, false);
    else fs.copyFileSync(source, target);
  }
}

const run = (cmd, args, options = {}) => execFileSync(cmd, args, Object.assign({ stdio: 'inherit' }, options));
const step = (text) => console.log('\n· ' + text);

// The first of these that exists, or null.
const firstFile = (list) => list.find((file) => file && fs.existsSync(file)) || null;
function onPath(name) {
  const exts = process.platform === 'win32' ? ['.exe', '.cmd', ''] : [''];
  for (const dir of (process.env.PATH || '').split(path.delimiter).filter(Boolean)) {
    for (const ext of exts) if (fs.existsSync(path.join(dir, name + ext))) return path.join(dir, name + ext);
  }
  return null;
}

// npm's or npx's own script beside this node (or under lib/ outside Windows), run with node so
// paths with spaces need no shell quoting.
const npmScript = (name) =>
  firstFile([
    path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', name),
    path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'npm', 'bin', name),
  ]);

// Octapu.exe shows the logo (packaging/windows/octapu.ico, from dev/make-icons.js) and its own
// name and version rather than Node's. resedit (MIT, plain JavaScript), which sets them in
// dev/exe-details.mjs, is fetched by npm into the build's temporary folder, at pinned versions,
// and never ships. It runs before the app script goes in.
function setWindowsIcon(program, work) {
  step('Setting the icon and file details (resedit, fetched by npm)');
  const npmCli = npmScript('npm-cli.js');
  const install = ['install', '--prefix', work, '--no-save', '--no-audit', '--no-fund', 'resedit@3.1.1', 'pe-library@2.0.3'];
  if (npmCli) run(process.execPath, [npmCli, ...install]);
  else run('npm', install, { shell: true });
  run(process.execPath, [
    path.join(__dirname, 'exe-details.mjs'),
    program,
    path.join(PACKAGING_DIR, 'windows', 'octapu.ico'),
    VERSION,
    PROGRAM,
    path.join(work, 'node_modules'),
  ]);
}

// The temporary folder goes whether the build works or not.
function buildProgram(outDir) {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'octapu-build-'));
  try {
    return buildProgramIn(outDir, work);
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
}

function buildProgramIn(outDir, work) {
  const blob = path.join(work, 'sea-prep.blob');
  const config = path.join(work, 'sea-config.json');
  fs.writeFileSync(config, JSON.stringify({ main: path.join(DASHBOARD_DIR, 'sea-main.js'), output: blob, disableExperimentalSEAWarning: true }, null, 2));
  step('Building the start-up script into a blob');
  run(process.execPath, ['--experimental-sea-config', config]);

  step('Copying Node ' + process.version + ' as ' + PROGRAM);
  const program = path.join(outDir, PROGRAM);
  fs.copyFileSync(process.execPath, program);
  if (process.platform !== 'win32') fs.chmodSync(program, 0o755);
  if (process.platform === 'win32') setWindowsIcon(program, work);

  step('Building the blob into ' + PROGRAM + ' (postject, fetched by npx)');
  const args = ['--yes', 'postject@1.0.0-alpha.6', program, 'NODE_SEA_BLOB', blob, '--sentinel-fuse', SEA_FUSE];
  if (process.platform === 'darwin') args.push('--macho-segment-name', 'NODE_SEA');
  const npxCli = npmScript('npx-cli.js');
  if (npxCli) run(process.execPath, [npxCli, ...args]);
  else run('npx', args);
  return program;
}

// Inno Setup's compiler, from the newest "Inno Setup <n>" folder in the usual install places
// (it installs as Inno Setup 6, 7 and so on).
function findInnoSetup() {
  const places = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], path.join(process.env.LOCALAPPDATA || '', 'Programs')].filter(Boolean);
  const found = places.flatMap((place) => {
    let names = [];
    try {
      names = fs.readdirSync(place);
    } catch {
      // Not on this computer.
    }
    return names
      .map((name) => ({ name, number: Number((name.match(/^Inno Setup (\d+)$/i) || [])[1]) }))
      .filter((d) => d.number && fs.existsSync(path.join(place, d.name, 'ISCC.exe')))
      .map((d) => ({ file: path.join(place, d.name, 'ISCC.exe'), number: d.number }));
  });
  found.sort((a, b) => b.number - a.number);
  return found.length ? found[0].file : null;
}

function packageWindows(outDir) {
  step('Zipping ' + NAME);
  const zip = path.join(DIST_DIR, NAME + '.zip');
  fs.rmSync(zip, { force: true });
  // Windows' own tar (bsdtar) can write a zip; Git's GNU tar can't, so it's named directly.
  const tar = firstFile([path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe')]) || 'tar';
  run(tar, ['-a', '-c', '-f', zip, '-C', DIST_DIR, NAME]);

  const iscc = findInnoSetup() || onPath('iscc');
  if (!iscc) {
    console.log('\nInno Setup isn\'t installed, so there\'s no installer. Install it free from https://jrsoftware.org/isinfo.php and build again.');
    return;
  }
  step('Building the installer with Inno Setup');
  run(iscc, [`/DVersion=${VERSION}`, `/DSource=${outDir}`, `/O${DIST_DIR}`, path.join(PACKAGING_DIR, 'windows', 'octapu.iss')]);
}

function packageLinux(outDir) {
  step('Making ' + NAME + '.tar.gz');
  run('tar', ['-czf', path.join(DIST_DIR, NAME + '.tar.gz'), '-C', DIST_DIR, NAME]);
  if (!onPath('dpkg-deb')) {
    console.log('\ndpkg-deb isn\'t here, so there\'s no .deb. Build on Ubuntu or Mint for one.');
    return;
  }
  // /opt/octapu holds the program and its files; a menu entry, an icon and an octapu command
  // point at it. Uninstalling removes them, never the data folder.
  step('Making the .deb');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'octapu-deb-'));
  const opt = path.join(root, 'opt', 'octapu');
  copyApp(outDir, opt, false);
  fs.chmodSync(path.join(opt, PROGRAM), 0o755);
  fs.mkdirSync(path.join(root, 'usr', 'bin'), { recursive: true });
  fs.symlinkSync('/opt/octapu/octapu', path.join(root, 'usr', 'bin', 'octapu'));
  fs.mkdirSync(path.join(root, 'usr', 'share', 'applications'), { recursive: true });
  fs.copyFileSync(path.join(PACKAGING_DIR, 'linux', 'octapu.desktop'), path.join(root, 'usr', 'share', 'applications', 'octapu.desktop'));
  // The square colour icon (dev/make-icons.js), where menus look for it by name.
  const icon = path.join(PACKAGING_DIR, 'linux', 'octapu.png');
  for (const dir of [['icons', 'hicolor', '256x256', 'apps'], ['pixmaps']]) {
    fs.mkdirSync(path.join(root, 'usr', 'share', ...dir), { recursive: true });
    fs.copyFileSync(icon, path.join(root, 'usr', 'share', ...dir, 'octapu.png'));
  }
  fs.mkdirSync(path.join(root, 'DEBIAN'), { recursive: true });
  const control = fs
    .readFileSync(path.join(PACKAGING_DIR, 'linux', 'control'), 'utf8')
    .replace('{{version}}', VERSION)
    .replace('{{arch}}', { x64: 'amd64', arm64: 'arm64' }[ARCH] || ARCH);
  fs.writeFileSync(path.join(root, 'DEBIAN', 'control'), control);
  // The package's own permissions, whatever the build folder had (a temporary folder is
  // private, and files from a Windows drive look executable): folders 755, files 644, and
  // only the program runnable. Its top folder stands for /, so it mustn't be private.
  (function settle(dir) {
    fs.chmodSync(dir, 0o755);
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) continue;
      if (entry.isDirectory()) settle(full);
      else fs.chmodSync(full, full === path.join(opt, PROGRAM) ? 0o755 : 0o644);
    }
  })(root);
  const deb = path.join(DIST_DIR, `octapu-system_${VERSION}_${{ x64: 'amd64', arm64: 'arm64' }[ARCH] || ARCH}.deb`);
  run('dpkg-deb', ['--build', '--root-owner-group', root, deb]);
  fs.rmSync(root, { recursive: true, force: true });
}

// Building a program needs Node 20.12 or later, and the program is that Node, so an old one
// (such as Linux Mint's own, 18 or 12) is stopped here with what to do instead.
const MIN_NODE = [20, 12];
function checkNode() {
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major > MIN_NODE[0] || (major === MIN_NODE[0] && minor >= MIN_NODE[1])) return;
  const linux = process.platform === 'linux'
    ? '\nOn Ubuntu or Linux Mint, the version in its own software sources is too old. Download the Linux "Standalone Binary" of the current LTS from https://nodejs.org/en/download, unpack it, and run the build with its bin/node, for example:\n  ~/node-v24.18.1-linux-x64/bin/node _Dashboard/dev/build.js\nNo installing or sudo is needed. (NodeSource or nvm also give a current Node.)'
    : '\nInstall the current LTS from https://nodejs.org.';
  throw new Error(`Node ${process.versions.node} can't build the program: it needs Node ${MIN_NODE.join('.')} or later (24 is recommended, as the program is built from the Node that runs this).${linux}`);
}

function main() {
  checkNode();
  const outDir = path.join(DIST_DIR, NAME);
  console.log(`Building ${NAME}`);
  fs.rmSync(outDir, { recursive: true, force: true });
  step('Copying the app\'s files to app/');
  copyApp(DASHBOARD_DIR, path.join(outDir, 'app'));
  buildProgram(outDir);
  if (process.platform === 'win32') packageWindows(outDir);
  else if (process.platform === 'linux') packageLinux(outDir);
  console.log(`\nDone: ${DIST_DIR}`);
}

try {
  main();
} catch (err) {
  console.error('\nThe build stopped: ' + err.message);
  process.exitCode = 1;
}
