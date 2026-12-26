// O `pnpm rules:publish`: o único caminho documentado para pôr `apps/admin/rules/firestore.rules` no ar. Roda o
// `pnpm test:rules`, mostra a diferença da regra publicada para a do Git, pergunta e publica só as regras. Sem
// diferença, sem a palavra `publicar` ou sem terminal, não publica nada. A regra no ar é lida pela API do Firebase
// Rules, com a conta do `firebase login`; o `FIREBASE_RULES_URL`, que o CLI também obedece, troca o endereço.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { confirm } from '../shared/confirm.ts';
import { errorMessage } from '../shared/error-message.ts';
import { PROJECT_ID, request, usingEmulator } from '../shared/firebase-rest.ts';
import { fetchPublishedRules, publishRules } from '../rules/publication.ts';

const adminDir = join(import.meta.dirname, '..');
const root = join(adminDir, '..', '..');
const rulesPath = join(adminDir, 'rules', 'firestore.rules');
const baseUrl = process.env.FIREBASE_RULES_URL ?? 'https://firebaserules.googleapis.com';

// Com o emulador definido, o token seria o dele, e a comparação não seria com o que está no ar.
if (usingEmulator) {
  console.error('Tire o FIRESTORE_EMULATOR_HOST do ambiente: o rules:publish compara e publica no Firebase real.');
  process.exit(1);
}

try {
  process.exitCode = await publishRules({
    projectId: PROJECT_ID,
    color: process.stdout.isTTY === true,
    interactive: process.stdin.isTTY === true,
    readRules: () => readFileSync(rulesPath, 'utf8'),
    runRulesTests: () =>
      spawnSync('pnpm', ['test:rules'], { cwd: root, stdio: ['ignore', 'inherit', 'inherit'] }).status === 0,
    fetchPublished: () => fetchPublishedRules(request, { baseUrl, projectId: PROJECT_ID }),
    hasUncommittedChanges: () => {
      const { status, stdout } = spawnSync('git', ['status', '--porcelain', '--', rulesPath], { cwd: root, encoding: 'utf8' });
      return status !== 0 || stdout !== '';
    },
    confirm,
    deploy: () =>
      spawnSync(
        'firebase',
        ['-c', join(adminDir, 'firebase.json'), 'deploy', '--only', 'firestore:rules', '--project', PROJECT_ID],
        { cwd: root, stdio: 'inherit' },
      ).status ?? 1,
    log: (line) => console.log(line),
  });
} catch (error) {
  console.error(`Regras não publicadas: ${errorMessage(error)}`);
  process.exit(1);
}
