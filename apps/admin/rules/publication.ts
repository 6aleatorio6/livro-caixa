// A parte do `pnpm rules:publish` que não toca no banco real por conta própria: achar a regra no ar, montar a diferença
// para a do Git e decidir o que fazer. Os acessos (a API, o `pnpm`, o `firebase`, o terminal) entram por parâmetro, e
// quem os liga é `commands/publish-rules.ts`.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { errorMessage } from '../shared/error-message.ts';

/** Um `GET` que devolve o JSON ou lança o erro, como o `request` do `firebase-rest.ts`. */
export type Get = <T>(url: string) => Promise<T>;

type ReleasePage = { releases?: { name: string; rulesetName: string }[]; nextPageToken?: string };
type Ruleset = { source?: { files?: { content: string }[] } };

async function readPublishedRules(get: Get, baseUrl: string, projectId: string) {
  // O nome exato: um banco com nome é `cloud.firestore/<banco>`, e o Storage é `firebase.storage/<bucket>`.
  const releaseName = `projects/${projectId}/releases/cloud.firestore`;
  let pageToken: string | undefined;
  do {
    const query = pageToken ? `?pageToken=${encodeURIComponent(pageToken)}` : '';
    const page: ReleasePage = await get<ReleasePage>(`${baseUrl}/v1/projects/${projectId}/releases${query}`);
    const release = page.releases?.find(({ name }) => name === releaseName);
    if (release) {
      const files = (await get<Ruleset>(`${baseUrl}/v1/${release.rulesetName}`)).source?.files ?? [];
      const [file] = files;
      if (files.length !== 1 || typeof file?.content !== 'string') {
        throw new Error(`${release.rulesetName} veio com ${files.length} arquivo(s), e não um só com o texto.`);
      }
      return file.content;
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  return null;
}

/** O texto da regra no ar no banco `(default)`, ou `null` num projeto que ainda não publicou nenhuma. */
export async function fetchPublishedRules(get: Get, { baseUrl, projectId }: { baseUrl: string; projectId: string }) {
  try {
    return await readPublishedRules(get, baseUrl, projectId);
  } catch (error) {
    throw new Error(`não deu para ler a regra no ar: ${errorMessage(error)}`);
  }
}

/** A diferença da regra no ar para a do Git, pelo `git diff`, ou `null` se os textos são idênticos. */
export function diffRules(published: string, local: string, { color }: { color: boolean }): string | null {
  if (published === local) return null;
  const folder = mkdtempSync(join(tmpdir(), 'regras-'));
  try {
    for (const [side, text] of [['publicado', published], ['git', local]] as const) {
      mkdirSync(join(folder, side));
      writeFileSync(join(folder, side, 'firestore.rules'), text);
    }
    const { status, stdout, stderr, error } = spawnSync(
      'git',
      [
        'diff',
        '--no-index',
        '--no-ext-diff',
        '--no-textconv',
        '--no-prefix',
        `--color=${color ? 'always' : 'never'}`,
        'publicado/firestore.rules',
        'git/firestore.rules',
      ],
      { cwd: folder, encoding: 'utf8' },
    );
    // Com diferença, o `git diff --no-index` sai com 1.
    if (status !== 1) throw new Error(`o git diff falhou: ${error?.message ?? stderr}`);
    return stdout;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

// Uma palavra, e não o `s` do `pnpm migrate`: o que se digita durante os testes, que levam quase um minuto, responde à
// pergunta, e um `s` adiantado publicaria sem a diferença ter sido vista.
const PUBLISH_WORD = 'publicar';

export type PublicationSteps = {
  projectId: string;
  color: boolean;
  /** Há um terminal para responder à pergunta. */
  interactive: boolean;
  readRules: () => string;
  runRulesTests: () => boolean;
  fetchPublished: () => Promise<string | null>;
  hasUncommittedChanges: () => boolean;
  confirm: (question: string, options: { expected: string }) => Promise<boolean>;
  /** Publica e devolve o código de saída do CLI. */
  deploy: () => number;
  log: (line: string) => void;
};

/** Testa, compara, pergunta e publica. Devolve o código de saída do comando. */
export async function publishRules(steps: PublicationSteps): Promise<number> {
  const { projectId, log } = steps;
  // Lido antes dos testes: só este texto, o testado, pode ir para o ar.
  const tested = steps.readRules();
  if (!steps.runRulesTests()) {
    log('\nOs testes das regras falharam: nada foi publicado.');
    return 1;
  }
  const published = await steps.fetchPublished();
  if (published === null) log(`\nO projeto ${projectId} ainda não tem regra publicada: a comparação é com uma vazia.`);
  const diff = diffRules(published ?? '', tested, { color: steps.color });
  if (diff === null) {
    log(`\nNada a publicar: a regra no ar no projeto ${projectId} é a do Git.`);
    return 0;
  }
  log(`\nRegras no ar -> regras do Git (projeto ${projectId}):\n${diff}`);
  if (!steps.interactive) {
    log('Sem terminal para confirmar: nada foi publicado.');
    return 0;
  }
  const warning = steps.hasUncommittedChanges()
    ? 'Atenção: apps/admin/rules/firestore.rules tem mudanças sem commit.\n'
    : '';
  const question = `${warning}Digite "${PUBLISH_WORD}" para pôr no ar (qualquer outra coisa cancela): `;
  if (!(await steps.confirm(question, { expected: PUBLISH_WORD }))) {
    log('Nada foi publicado.');
    return 0;
  }
  if (steps.readRules() !== tested) {
    log('apps/admin/rules/firestore.rules mudou depois dos testes: nada foi publicado. Rode de novo.');
    return 1;
  }
  const status = steps.deploy();
  log(
    status === 0
      ? `\nRegras publicadas no projeto ${projectId}.`
      : `\nA publicação falhou: o firebase saiu com o código ${status}. Confira no console o que está no ar.`,
  );
  return status;
}
