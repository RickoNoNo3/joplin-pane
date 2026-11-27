const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.join(__dirname, '..');
const output = path.join(root, 'dist');
const stage = fs.mkdtempSync(path.join(os.tmpdir(), 'joplin-panes-npm-'));
const { name, version, description, repository, main, engines, dependencies } = require('../package.json');
const { packages } = require('../package-lock.json');

try {
  // The desktop builder supplies its own Electron; the npm install needs it as a runtime dependency.
  const runtime = Object.fromEntries(
    [...Object.keys(dependencies), 'electron'].map(name => [name, packages[`node_modules/${name}`].version])
  );
  fs.writeFileSync(path.join(stage, 'package.json'), JSON.stringify({
    name, version, description, repository, main, engines,
    bin: { 'joplin-panes': 'launch.cjs' },
    dependencies: runtime
  }, null, 2));
  for (const entry of ['src', 'assets', 'README.md', 'docs/images', 'LICENSE']) {
    const from = path.join(root, entry);
    if (fs.existsSync(from)) fs.cpSync(from, path.join(stage, entry), { recursive: true });
  }
  fs.copyFileSync(path.join(__dirname, 'launch.cjs'), path.join(stage, 'launch.cjs'));
  fs.chmodSync(path.join(stage, 'launch.cjs'), 0o755);
  fs.mkdirSync(output, { recursive: true });
  const pack = execFileSync(process.execPath, [
    process.env.npm_execpath, 'pack', stage, '--pack-destination', stage, '--json'
  ], { encoding: 'utf8' });
  const [{ filename }] = JSON.parse(pack);
  fs.copyFileSync(path.join(stage, filename), path.join(output, 'joplin-panes.tgz'));
  console.log('Created dist/joplin-panes.tgz');
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
