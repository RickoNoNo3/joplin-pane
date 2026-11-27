const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron: electron } = require('playwright');
const { version } = require('../package.json');

async function main() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'joplin-panes-smoke-'));
  let app;
  const watchdog = setTimeout(() => {
    console.error('Packaged app validation did not finish within 90 seconds.');
    try {
      app?.process().kill();
    } finally {
      process.exit(1);
    }
  }, 90_000);
  try {
    app = await electron.launch({
      executablePath: path.resolve(process.argv[2]),
      args: process.platform === 'linux' ? ['--no-sandbox'] : [],
      env: { ...process.env, JOPLINPANES_CONFIG: profile }
    });
    console.log('Packaged app started; checking the workspace.');
    const workspace = await app.firstWindow();
    await workspace.locator('#workspace .empty').waitFor();
    assert.equal(await workspace.title(), 'JoplinPanes');
    assert.equal(await app.evaluate(({ app }) => app.getVersion()), version);
    console.log('Workspace loaded; checking settings.');
    const [settings] = await Promise.all([
      app.waitForEvent('window', { timeout: 15_000 }),
      workspace.evaluate(() => window.api.invoke('dialog', 'settings'))
    ]);
    await settings.locator('input[data-setting="apiUrl"]').waitFor();
    assert.equal(await settings.locator('[data-app-version]').textContent(), `JoplinPanes v${version}`);
    console.log(`Packaged app opened its workspace and displayed v${version} in settings.`);
  } finally {
    try {
      await app?.close();
    } finally {
      clearTimeout(watchdog);
      fs.rmSync(profile, { recursive: true, force: true });
    }
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
