// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./wait-for-compile.mjs', import.meta.url));

for (const { reason, args } of [
  { reason: 'without a port', args: [] },
  { reason: 'with port 0', args: ['--port', '0'] },
  { reason: 'with a port above 65535', args: ['--port', '65536'] },
  { reason: 'with a port that is not a number', args: ['--port', 'abc'] },
]) {
  test(`Should refuse to run ${reason}`, () => {
    const { status, stderr } = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });

    assert.equal(status, 1);
    assert.match(stderr, /Uso: wait-for-compile\.mjs --port <porta>/);
  });
}
