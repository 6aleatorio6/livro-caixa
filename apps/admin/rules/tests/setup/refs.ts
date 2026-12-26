import { collection, doc } from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';

export const allowedEmailDocOf = (firestore: Firestore, email: string) => doc(firestore, 'allowedEmails', email);

export const tagsDocOf = (firestore: Firestore) => doc(firestore, 'settings', 'tags');

export const settingsDocOf = (firestore: Firestore, id: string) => doc(firestore, 'settings', id);

export const settingsOf = (firestore: Firestore) => collection(firestore, 'settings');

export const recurringBillOf = (firestore: Firestore, id: string) => doc(firestore, 'recurringBills', id);

export const entryDocOf = (firestore: Firestore, id: string) => doc(firestore, 'entries', id);

export const entriesOf = (firestore: Firestore) => collection(firestore, 'entries');

export const fileOf = (firestore: Firestore, id: string) => doc(firestore, 'files', id);

export const fileContentOf = (firestore: Firestore, id: string) => doc(firestore, 'fileContents', id);

export const recurringBillsOf = (firestore: Firestore) => collection(firestore, 'recurringBills');

export const overdueMonthDocOf = (firestore: Firestore, id: string) => doc(firestore, 'overdueMonths', id);

export const overdueMonthsOf = (firestore: Firestore) => collection(firestore, 'overdueMonths');

export const pushTokenDocOf = (firestore: Firestore, token: string) => doc(firestore, 'pushTokens', token);

export const pushTokensOf = (firestore: Firestore) => collection(firestore, 'pushTokens');
