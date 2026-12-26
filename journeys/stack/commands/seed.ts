// `pnpm journeys:seed <cenário> [PARAM=valor …]`: roda um cenário de `stack/scenarios/scenarios.ts` no Firestore do
// emulador das jornadas, sem o Maestro e sem aparelho, e imprime o que ele devolve.
import { connect } from 'node:net';

import { scenariosByName } from '../scenarios/scenarios.ts';
import { openEmulatorFirestore } from '../shared/firestore.ts';
import { DATA_PORT, readEmulatorPorts, readProjectInfo } from '../shared/project.ts';

const NAMES = Object.keys(scenariosByName).join(', ');
const USAGE = `Uso: pnpm journeys:seed <cenário> [PARAM=valor …]

Roda um cenário nos emuladores do Firebase da pilha das jornadas (pnpm journeys:stack).
Cenários: ${NAMES}.
Os parâmetros são os que o fluxo passa ao cenário, como EMAIL=ana.souza@exemplo.com.`;

function isPortOpen(port: number) {
  return new Promise<boolean>((resolve) => {
    const socket = connect({ port, host: 'localhost' });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => resolve(false));
  });
}

function parseParams(pairs: string[]) {
  return Object.fromEntries(
    pairs.map((pair) => {
      const match = /^([A-Z]+)=(.+)$/s.exec(pair);
      if (!match) throw new Error(`Parâmetro mal escrito: "${pair}". O formato é PARAM=valor, como EMAIL=a@b.com.`);
      return [match[1], match[2]];
    }),
  );
}

async function runScenario(name: string | undefined, pairs: string[]) {
  const scenario = name && Object.hasOwn(scenariosByName, name) ? scenariosByName[name] : undefined;
  if (!scenario) {
    const problem = name ? `Cenário desconhecido: "${name}".` : 'Falta o cenário.';
    throw new Error(`${problem} Os que existem: ${NAMES}.`);
  }
  const params = parseParams(pairs);
  // O Firestore é um só: semear no meio de uma rodada trocaria os dados embaixo do fluxo.
  if (await isPortOpen(DATA_PORT)) {
    throw new Error(`A porta ${DATA_PORT} está ocupada: há uma rodada no ar, com o mesmo Firestore.`);
  }
  const ports = readEmulatorPorts();
  for (const port of [ports.firestore, ports.auth]) {
    if (!(await isPortOpen(port))) {
      throw new Error(`Os emuladores do Firebase não estão de pé (porta ${port}): rode pnpm journeys:stack.`);
    }
  }
  const firestore = await openEmulatorFirestore(readProjectInfo().project_id, ports.firestore, console.warn);
  try {
    return await firestore.asOwner((owner) => scenario(owner, params));
  } finally {
    await firestore.close();
  }
}

const [name, ...pairs] = process.argv.slice(2);
if (name === '--help') {
  console.log(USAGE);
} else {
  try {
    console.log(JSON.stringify((await runScenario(name, pairs)) ?? {}, null, 2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
