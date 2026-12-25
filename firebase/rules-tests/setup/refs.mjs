import { collection, doc } from 'firebase/firestore';

export const allowedEmailDocOf = (firestore, email) => doc(firestore, 'allowedEmails', email);

export const tagsDocOf = (firestore) => doc(firestore, 'settings', 'tags');

export const settingsDocOf = (firestore, id) => doc(firestore, 'settings', id);

export const settingsOf = (firestore) => collection(firestore, 'settings');

export const recurringBillOf = (firestore, id) => doc(firestore, 'recurringBills', id);

export const entryDocOf = (firestore, id) => doc(firestore, 'entries', id);

export const entriesOf = (firestore) => collection(firestore, 'entries');

export const fileOf = (firestore, id) => doc(firestore, 'files', id);

export const fileContentOf = (firestore, id) => doc(firestore, 'fileContents', id);

export const recurringBillsOf = (firestore) => collection(firestore, 'recurringBills');

export const overdueMonthDocOf = (firestore, id) => doc(firestore, 'overdueMonths', id);

export const overdueMonthsOf = (firestore) => collection(firestore, 'overdueMonths');

export const pushTokenDocOf = (firestore, token) => doc(firestore, 'pushTokens', token);

export const pushTokensOf = (firestore) => collection(firestore, 'pushTokens');
