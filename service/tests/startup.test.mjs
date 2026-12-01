import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { spawn } from 'node:child_process';

test('an occupied port fails startup instead of reporting a healthy listener', async () => {
  const blocker = createServer();
  blocker.listen(0);
  await new Promise(resolve => blocker.once('listening', resolve));
  const child = spawn(process.execPath, ['service/dist/index.js'], {
    cwd: new URL('../../', import.meta.url),
    env: { ...process.env, PORT: String(blocker.address().port), JWT_SECRET: 'test-only-secret-at-least-32-bytes-long', NODE_ENV: 'development' },
    windowsHide: true, stdio: 'pipe',
  });
  let output = '';
  child.stdout.on('data', data => { output += data; });
  child.stderr.on('data', data => { output += data; });
  try {
    const code = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('Child did not exit')), 10000);
      child.once('exit', code => { clearTimeout(timer); resolve(code); });
      child.once('error', error => { clearTimeout(timer); reject(error); });
    });
    assert.equal(code, 1);
    assert.match(output, /could not listen/);
    assert.equal(output.includes('API listening'), false);
  } finally { child.kill(); await new Promise(resolve => blocker.close(resolve)); }
});
