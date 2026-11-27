#!/usr/bin/env node
const { spawn } = require('node:child_process');

function reportError(error) {
  console.error(`Could not launch JoplinPanes: ${error.message}`);
  process.exitCode = 1;
}

try {
  const app = spawn(require('electron'), [__dirname, ...process.argv.slice(2)], { stdio: 'inherit' });
  app.once('error', reportError);
  app.once('exit', code => { process.exitCode = code ?? 1; });
} catch (error) {
  reportError(error);
}
