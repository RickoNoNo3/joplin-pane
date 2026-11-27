const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { _electron: electron } = require('playwright');

async function main() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'joplin-panes-smoke-'));
  let app;
  try {
    app = await electron.launch({
      executablePath: path.resolve(process.argv[2]),
      args: process.platform === 'linux' ? ['--no-sandbox'] : [],
      env: { ...process.env, JOPLINPANES_CONFIG: profile }
    });
    const window = await app.firstWindow();
    await window.locator('#workspace .empty').waitFor();
    assert.equal(await window.title(), 'JoplinPanes');
    const [settings] = await Promise.all([
      app.waitForEvent('window'),
      window.locator('[data-action="settings"]').click()
    ]);
    await settings.locator('input[data-setting="apiUrl"]').waitFor();
    console.log('Packaged app opened its workspace and settings.');
  } finally {
    await app?.close();
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
