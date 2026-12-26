import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PassThrough } from 'node:stream';

import { confirm } from './confirm.ts';

function answering(text: string, options: { expected?: string } = {}) {
  const input = new PassThrough();
  const answer = confirm('Gravar? (s/N) ', { ...options, input, output: new PassThrough() });
  input.end(text);
  return answer;
}

describe('confirm', () => {
  it('Should accept only s, in either case', async () => {
    assert.equal(await answering(' S \n'), true);
    assert.equal(await answering('sim\n'), false);
    assert.equal(await answering('\n'), false);
  });

  it('Should accept only the expected word, and no longer s, when one is given', async () => {
    assert.equal(await answering(' Publicar \n', { expected: 'publicar' }), true);
    assert.equal(await answering('s\n', { expected: 'publicar' }), false);
    assert.equal(await answering('publica\n', { expected: 'publicar' }), false);
  });

  it('Should answer no when the input closes without an answer', async () => {
    assert.equal(await answering(''), false);
  });
});
