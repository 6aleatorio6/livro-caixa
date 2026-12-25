import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it } from 'node:test';
import { PassThrough } from 'node:stream';

import { confirm } from './confirm.ts';
import { diffRules, fetchPublishedRules, publishRules } from './rules-publication.ts';
import type { Get, PublicationSteps } from './rules-publication.ts';

const PROJECT = 'demo';
const DEFAULT_RELEASE = `projects/${PROJECT}/releases/cloud.firestore`;

type Reply = { status: number; body: unknown };

let replies: Record<string, Reply> = {};
const server = createServer((request, response) => {
  const reply = replies[request.url ?? ''] ?? { status: 404, body: { error: 'não encontrado' } };
  response.writeHead(reply.status, { 'Content-Type': 'application/json' }).end(JSON.stringify(reply.body));
});
let baseUrl = '';

before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => server.close());
beforeEach(() => (replies = {}));

// Falha como o `request` do `firebase-rest.ts`, sem a conta do CLI.
const get: Get = async <T>(url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} respondeu ${response.status}`);
  return (await response.json()) as T;
};

const releases = (page = '') => `/v1/projects/${PROJECT}/releases${page && `?pageToken=${page}`}`;
const ok = (body: unknown): Reply => ({ status: 200, body });
const release = (name: string, ruleset: string) => ({ name, rulesetName: `projects/${PROJECT}/rulesets/${ruleset}` });
const ruleset = (content: string) => ok({ source: { files: [{ name: 'firestore.rules', content }] } });
const published = () => fetchPublishedRules(get, { baseUrl, projectId: PROJECT });

describe('fetchPublishedRules', () => {
  it('Should pick the release of the default database, not of a named one or of Storage', async () => {
    replies[releases()] = ok({
      releases: [
        release(`${DEFAULT_RELEASE}/other`, 'named'),
        release(`projects/${PROJECT}/releases/firebase.storage/bucket`, 'storage'),
        release(DEFAULT_RELEASE, 'live'),
      ],
    });
    replies[`/v1/projects/${PROJECT}/rulesets/live`] = ruleset('no ar\n');

    assert.equal(await published(), 'no ar\n');
  });

  it('Should follow the pages of the release list', async () => {
    replies[releases()] = ok({ releases: [release(`${DEFAULT_RELEASE}/other`, 'named')], nextPageToken: 'p 2' });
    replies[releases('p%202')] = ok({ releases: [release(DEFAULT_RELEASE, 'live')] });
    replies[`/v1/projects/${PROJECT}/rulesets/live`] = ruleset('segunda página');

    assert.equal(await published(), 'segunda página');
  });

  it('Should return null when the default database has no release yet', async () => {
    replies[releases()] = ok({});

    assert.equal(await published(), null);
  });

  it('Should fail when the release list is refused', async () => {
    replies[releases()] = { status: 403, body: {} };

    await assert.rejects(published, /não deu para ler a regra no ar.*403/);
  });

  it('Should fail when the ruleset of the release is not found', async () => {
    replies[releases()] = ok({ releases: [release(DEFAULT_RELEASE, 'gone')] });

    await assert.rejects(published, /não deu para ler a regra no ar.*404/);
  });

  it('Should fail when the ruleset does not come with exactly one file', async () => {
    replies[releases()] = ok({ releases: [release(DEFAULT_RELEASE, 'live')] });

    replies[`/v1/projects/${PROJECT}/rulesets/live`] = ok({ source: {} });
    await assert.rejects(published, /não deu para ler a regra no ar.*0 arquivo/);

    const files = [{ name: 'a.rules', content: 'a' }, { name: 'b.rules', content: 'b' }];
    replies[`/v1/projects/${PROJECT}/rulesets/live`] = ok({ source: { files } });
    await assert.rejects(published, /não deu para ler a regra no ar.*2 arquivo/);
  });

  it('Should fail on a network error, saying its cause', async () => {
    await assert.rejects(
      () => fetchPublishedRules(get, { baseUrl: 'http://127.0.0.1:1', projectId: PROJECT }),
      /não deu para ler a regra no ar.*(ECONNREFUSED|bad port)/,
    );
  });
});

describe('diffRules', () => {
  it('Should return null for the exact same text', () => {
    assert.equal(diffRules('a\n', 'a\n', { color: false }), null);
  });

  it('Should show the published lines as removed and the Git ones as added', () => {
    const diff = diffRules('velha\n', 'nova\n', { color: false }) ?? '';

    assert.match(diff, /^--- publicado\/firestore\.rules$/m);
    assert.match(diff, /^\+\+\+ git\/firestore\.rules$/m);
    assert.match(diff, /^-velha$/m);
    assert.match(diff, /^\+nova$/m);
  });

  it('Should show a difference of only the trailing newline', () => {
    assert.match(diffRules('a', 'a\n', { color: false }) ?? '', /No newline at end of file/);
  });

  it('Should color the diff only when asked', () => {
    assert.ok(diffRules('a\n', 'b\n', { color: true })?.includes('\u001b['));
    assert.ok(!diffRules('a\n', 'b\n', { color: false })?.includes('\u001b['));
  });
});

const QUESTION = 'Digite "publicar" para pôr no ar (qualquer outra coisa cancela): ';

/**
 * Os passos de uma publicação com a regra no ar diferente, anotando o que aconteceu. `answer` já está na entrada antes
 * da pergunta, como o que se digita durante os testes das regras.
 */
function scenario({ answer = 'publicar', ...overrides }: Partial<PublicationSteps> & { answer?: string } = {}) {
  const lines: string[] = [];
  const questions: string[] = [];
  let deploys = 0;
  const steps: PublicationSteps = {
    projectId: PROJECT,
    color: false,
    interactive: true,
    readRules: () => 'nova\n',
    runRulesTests: () => true,
    fetchPublished: async () => 'velha\n',
    hasUncommittedChanges: () => false,
    confirm: (question, options) => {
      questions.push(question);
      lines.push(question);
      const input = new PassThrough();
      input.end(`${answer}\n`);
      return confirm(question, { ...options, input, output: new PassThrough() });
    },
    deploy: () => {
      deploys += 1;
      return 0;
    },
    log: (line) => lines.push(line),
    ...overrides,
  };
  return {
    run: () => publishRules(steps),
    output: () => lines.join('\n'),
    questions,
    deploys: () => deploys,
  };
}

describe('publishRules', () => {
  it('Should publish when the word is typed at the question, which comes after the project and the diff', async () => {
    const { run, output, questions, deploys } = scenario();

    assert.equal(await run(), 0);
    assert.equal(deploys(), 1);
    assert.deepEqual(questions, [QUESTION]);
    assert.match(output(), /projeto demo[\s\S]*-velha[\s\S]*Digite "publicar"[\s\S]*Regras publicadas/);
  });

  it('Should publish nothing and fail when the rules tests fail', async () => {
    let fetched = false;
    const { run, output, deploys } = scenario({
      runRulesTests: () => false,
      fetchPublished: async () => {
        fetched = true;
        return null;
      },
    });

    assert.equal(await run(), 1);
    assert.equal(deploys(), 0);
    assert.equal(fetched, false);
    assert.match(output(), /testes das regras falharam/);
  });

  it('Should not ask when the published rules are the ones in Git', async () => {
    const { run, output, questions, deploys } = scenario({ fetchPublished: async () => 'nova\n' });

    assert.equal(await run(), 0);
    assert.deepEqual(questions, []);
    assert.equal(deploys(), 0);
    assert.match(output(), /Nada a publicar/);
  });

  it('Should publish nothing when an s typed during the tests answers the question', async () => {
    const { run, output, questions, deploys } = scenario({ answer: 's' });

    assert.equal(await run(), 0);
    assert.deepEqual(questions, [QUESTION]);
    assert.equal(deploys(), 0);
    assert.match(output(), /Nada foi publicado/);
  });

  it('Should neither ask nor publish when the published rules cannot be read', async () => {
    const { run, questions, deploys } = scenario({
      fetchPublished: async () => {
        throw new Error('não deu para ler a regra no ar');
      },
    });

    await assert.rejects(run, /não deu para ler a regra no ar/);
    assert.deepEqual(questions, []);
    assert.equal(deploys(), 0);
  });

  it('Should not even ask without a terminal', async () => {
    const { run, output, questions, deploys } = scenario({ interactive: false });

    assert.equal(await run(), 0);
    assert.deepEqual(questions, []);
    assert.equal(deploys(), 0);
    assert.match(output(), /Sem terminal/);
  });

  it('Should say there is no published rule yet and compare with an empty one', async () => {
    const { run, output, deploys } = scenario({ fetchPublished: async () => null });

    assert.equal(await run(), 0);
    assert.equal(deploys(), 1);
    assert.match(output(), /ainda não tem regra publicada/);
    assert.match(output(), /\+nova/);
  });

  it('Should warn in the question about uncommitted changes, without blocking', async () => {
    const { run, questions, deploys } = scenario({ hasUncommittedChanges: () => true });

    assert.equal(await run(), 0);
    assert.match(questions[0] ?? '', /sem commit[\s\S]*Digite "publicar"/);
    assert.equal(deploys(), 1);
  });

  it('Should stop when the rules file changes after the tests', async () => {
    let text = 'nova\n';
    const { run, output, deploys } = scenario({
      readRules: () => text,
      confirm: async () => {
        text = 'não testada\n';
        return true;
      },
    });

    assert.equal(await run(), 1);
    assert.equal(deploys(), 0);
    assert.match(output(), /mudou depois dos testes/);
  });

  it('Should stop when the rules file changes while the tests run', async () => {
    let text = 'nova\n';
    const { run, output, deploys } = scenario({
      readRules: () => text,
      runRulesTests: () => {
        text = 'não testada\n';
        return true;
      },
    });

    assert.equal(await run(), 1);
    assert.equal(deploys(), 0);
    assert.match(output(), /mudou depois dos testes/);
  });

  it('Should return the exit code of a failed deploy', async () => {
    const { run, output } = scenario({ deploy: () => 2 });

    assert.equal(await run(), 2);
    assert.match(output(), /código 2/);
    assert.doesNotMatch(output(), /Regras publicadas/);
  });
});
