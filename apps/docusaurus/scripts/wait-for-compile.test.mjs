// @ts-check
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('./wait-for-compile.mjs', import.meta.url));

/** @param {string[]} args */
function runScript(...args) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8' });
}

// Sem a porta, o script perguntaria à de outro checkout e diria "limpo" sobre uma compilação que não viu.
test('Should refuse to run without the port of the server', () => {
  const { status, stderr } = runScript();

  assert.equal(status, 1);
  assert.match(stderr, /Uso: wait-for-compile\.mjs --port <porta>/);
});

for (const invalidPort of ['0', '65536', 'abc']) {
  test(`Should refuse the port "${invalidPort}"`, () => {
    const { status, stderr } = runScript('--port', invalidPort);

    assert.equal(status, 1);
    assert.match(stderr, /Uso: wait-for-compile\.mjs --port <porta>/);
  });
}
