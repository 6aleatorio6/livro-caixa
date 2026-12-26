import { doc, writeBatch } from '@react-native-firebase/firestore';

import { allowedEmailId } from '@/shared/services/allowedEmail/allowedEmailId';
import { firestoreDb } from '@/shared/services/firebase/firestoreDb';

/** O admin tira uma pessoa da lista; a regra só deixa quando ela não é admin e não tem lançamentos. */
export function removeAllowedEmailService({ email }: { email: string }) {
  const batch = writeBatch(firestoreDb);
  batch.delete(doc(firestoreDb, 'allowedEmails', allowedEmailId(email)));
  return batch.commit();
}
