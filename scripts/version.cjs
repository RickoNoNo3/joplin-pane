const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { version } = require('../package.json');
const lock = require('../package-lock.json');

const root = path.join(__dirname, '..');
const tag = `v${version}`;
const [command, ref = process.env.GITHUB_REF_TYPE === 'tag' ? process.env.GITHUB_REF_NAME : undefined] =
  process.argv.slice(2);

assert.equal(lock.version, version, 'package-lock.json version must match package.json');
assert.equal(lock.packages[''].version, version, 'The locked root package version must match package.json');
if (ref) assert.equal(ref, tag, `Release tag must be ${tag}`);

if (command === 'tag') {
  const changes = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
  assert.equal(changes, '', 'Commit the release changes before creating its tag');
  execFileSync('git', ['tag', tag], { cwd: root, stdio: 'inherit' });
}

console.log(tag);
