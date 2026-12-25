import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { errorMessage } from './error-message.ts';

describe('errorMessage', () => {
  it('Should add the cause, which is where fetch says why the network failed', async () => {
    const error = await fetch('http://127.0.0.1:1').catch((failure: unknown) => failure);

    assert.match(errorMessage(error), /^fetch failed \((.*ECONNREFUSED.*|bad port)\)$/);
  });

  it('Should say the code when every address of the host failed, which leaves the cause without a message', () => {
    const cause = Object.assign(new AggregateError([]), { code: 'ETIMEDOUT' });

    assert.equal(errorMessage(new TypeError('fetch failed', { cause })), 'fetch failed (ETIMEDOUT)');
  });

  it('Should return only the message of an error without a cause', () => {
    assert.equal(errorMessage(new Error('o backup falhou')), 'o backup falhou');
  });

  it('Should return the text of what is thrown and is not an error', () => {
    assert.equal(errorMessage('parou'), 'parou');
  });
});
