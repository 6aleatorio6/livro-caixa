// O `pnpm add-admin <email>`: faz da pessoa a admin do app, gravando `isAdmin: true` na entrada dela em
// `allowedEmails` (o app não cria admin: as regras só deixam o console ou o Admin SDK fazer isso). Usa a conta
// do `firebase login` e o Firestore de verdade (`firebase-rest.ts`); com `FIRESTORE_EMULATOR_HOST` definido, grava
// no emulador. O ID da entrada é o e-mail em minúsculas. Uma entrada que já existe só ganha o `isAdmin`; as outras
// chaves (`name`, `uid`, `hasEntries`) ficam como estão.
import { errorMessage } from '../shared/error-message.ts';
import { firestoreBase, getDocument, PROJECT_ID, request } from '../shared/firebase-rest.ts';
import type { Fields } from '../shared/firebase-rest.types.ts';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Uso: pnpm add-admin <email>');
  process.exit(1);
}

// O e-mail pode ter um `#` ou um `?`, que cortariam a URL.
const encodedPath = `allowedEmails/${encodeURIComponent(email)}`;

try {
  const exists = (await getDocument(encodedPath)) !== null;
  const fields: Fields = exists
    ? { isAdmin: { booleanValue: true } }
    : { isAdmin: { booleanValue: true }, hasEntries: { booleanValue: false } };
  const mask = Object.keys(fields).map((field) => `updateMask.fieldPaths=${field}`).join('&');
  await request(`${firestoreBase}/${encodedPath}?${mask}`, { method: 'PATCH', body: JSON.stringify({ fields }) });
  console.log(`${email} agora é admin${exists ? '' : ' (entrada criada)'} no projeto ${PROJECT_ID}.`);
} catch (error) {
  console.error(`Admin não gravado: ${errorMessage(error)}`);
  process.exit(1);
}
