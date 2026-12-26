// O que os comandos das jornadas leem do repositório para chegar aos emuladores: o projeto do app e as
// portas do `apps/admin/firebase.json`.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const GOOGLE_SERVICES = fileURLToPath(new URL('../../../apps/mobile/google-services.json', import.meta.url));
const FIREBASE_CONFIG = fileURLToPath(new URL('../../../apps/admin/firebase.json', import.meta.url));

/** A porta do servidor de dados, ocupada enquanto uma rodada está no ar. */
export const DATA_PORT = 4020;

export function readProjectInfo(): { project_id: string } {
  if (!existsSync(GOOGLE_SERVICES)) {
    throw new Error(`Falta o ${GOOGLE_SERVICES}: os emuladores e as jornadas usam o projeto do app.`);
  }
  return JSON.parse(readFileSync(GOOGLE_SERVICES, 'utf8')).project_info;
}

export function readEmulatorPorts() {
  const { emulators } = JSON.parse(readFileSync(FIREBASE_CONFIG, 'utf8'));
  return { auth: emulators.auth.port as number, firestore: emulators.firestore.port as number };
}
