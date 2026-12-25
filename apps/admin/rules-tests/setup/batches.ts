import { writeBatch } from 'firebase/firestore';
import type { DocumentData, Firestore, WriteBatch } from 'firebase/firestore';

import { overdueMonthIdOf, contributionOf, oneOffBillOf, overduePaymentOf, paidLaterOverdueMonthOf, receiptContentOf, receiptFileOf, recurringPaymentOf } from './documents.ts';
import { overdueMonthDocOf, entryDocOf, allowedEmailDocOf, fileContentOf, fileOf } from './refs.ts';

/** Um `overdueMonths` a mais no lote. */
export type ExtraOverdueMonth = [id: string, document: DocumentData];

/** `content: null` deixa o conteúdo fora do lote. */
type ReceiptBatchOptions = { file?: DocumentData; content?: DocumentData | null };

/** As opções do lote de um lançamento; o que falta vem do padrão de cada função. */
export type EntryBatchOptions = {
  entryId?: string;
  entry?: DocumentData;
  fileId?: string;
  file?: DocumentData | null;
  email?: string;
  markHasEntries?: boolean;
  extraOverdueMonths?: ExtraOverdueMonth[];
};

export type ContributionBatchOptions = EntryBatchOptions & { unownedPayment?: DocumentData | null };

export type PayOverdueOptions = Omit<EntryBatchOptions, 'entry'> & {
  entry?: DocumentData | null;
  overdueMonth?: DocumentData | null;
  updateOverdueMonth?: boolean;
  overdueMonthChanges?: DocumentData;
  extraEntries?: [id: string, entry: DocumentData, fileId: string][];
};

type TakeOwnershipOptions = {
  paymentId: string;
  owner: DocumentData;
  file?: DocumentData | null;
  email?: string;
  deleteContributionId?: string | null;
};

type PaymentToContributionOptions = { paymentId: string; removal: DocumentData; contributionId: string; contribution: DocumentData };

export type ReplaceReceiptOptions = {
  entryId: string;
  oldFileId: string | null;
  newFileId: string;
  changes?: DocumentData;
  newFile?: DocumentData | null;
};

type DeleteEntryOptions = { entryId: string; fileId: string | null };

/** `null` deixa o documento fora do lote. */
type DeleteOverdueOptions = { entryId?: string | null; fileId?: string; overdueMonthId?: string | null };

// O registro e o conteúdo do comprovante entram e saem do lote juntos, como o app os grava.
function addReceipt(batch: WriteBatch, firestore: Firestore, id: string, file: DocumentData) {
  batch.set(fileOf(firestore, id), file);
  batch.set(fileContentOf(firestore, id), receiptContentOf(file.sizeBytes));
}

function deleteReceipt(batch: WriteBatch, firestore: Firestore, id: string) {
  batch.delete(fileOf(firestore, id));
  batch.delete(fileContentOf(firestore, id));
}

/** O lote que apaga o registro e o conteúdo de um comprovante, sem o lançamento. */
export function deleteReceiptBatch(firestore: Firestore, id: string) {
  const batch = writeBatch(firestore);
  deleteReceipt(batch, firestore, id);
  return batch.commit();
}

/**
 * O lote de um comprovante sem o lançamento: o registro e o conteúdo (`content: null` deixa o conteúdo de fora; o
 * padrão tem o tamanho do `sizeBytes` do registro).
 */
export function receiptBatch(firestore: Firestore, id: string, { file = receiptFileOf(), content = receiptContentOf(file.sizeBytes) }: ReceiptBatchOptions = {}) {
  const batch = writeBatch(firestore);
  batch.set(fileOf(firestore, id), file);
  if (content !== null) batch.set(fileContentOf(firestore, id), content);
  return batch.commit();
}

/**
 * O lote como o app grava: o registro e o conteúdo do arquivo, o lançamento e o `hasEntries: true` de `email`.
 * `file: null` deixa o registro e o conteúdo de fora, e `markHasEntries: false` deixa de fora o `hasEntries`;
 * `extraOverdueMonths` são pares `[id, documento]` de `overdueMonths` que entram no mesmo lote.
 */
function addEntryBatch(
  firestore: Firestore,
  {
    entryId,
    entry,
    fileId = entry.receiptFileId,
    file = receiptFileOf(),
    email = 'bruno@gmail.com',
    markHasEntries = true,
    extraOverdueMonths = [],
  }: EntryBatchOptions & { entryId: string; entry: DocumentData },
) {
  const batch = writeBatch(firestore);
  if (file !== null) addReceipt(batch, firestore, fileId, file);
  batch.set(entryDocOf(firestore, entryId), entry);
  for (const [id, document] of extraOverdueMonths) batch.set(overdueMonthDocOf(firestore, id), document);
  if (markHasEntries) batch.update(allowedEmailDocOf(firestore, email), { hasEntries: true });
  return batch.commit();
}

export function addOneOffBillBatch(firestore: Firestore, { entryId = 'e1', entry = oneOffBillOf(), ...rest }: EntryBatchOptions = {}) {
  return addEntryBatch(firestore, { entryId, entry, ...rest });
}

/**
 * O lote do pagamento como o app grava: o id do lançamento é `{month}_{recurringBillId}` (o do `entry`, a não
 * ser que `entryId` o troque). Se o documento já existe, a gravação vira um `update`.
 */
export function addPaymentBatch(firestore: Firestore, { entry = recurringPaymentOf(), entryId = `${entry.month}_${entry.recurringBillId}`, ...rest }: EntryBatchOptions = {}) {
  return addEntryBatch(firestore, { entryId, entry, ...rest });
}

/**
 * O lote da contribuição como o app grava: o comprovante, a contribuição (`entryId`, id gerado) e o `hasEntries`. Na
 * primeira contribuição de um mês sem pagamento, `unownedPayment` entra no lote com o id `{month}_{recurringBillId}`;
 * `extraOverdueMonths` são pares `[id, documento]` de `overdueMonths` do mesmo lote.
 */
export function addContributionBatch(firestore: Firestore, { entryId = 'c1', entry = contributionOf(), unownedPayment = null, ...rest }: ContributionBatchOptions = {}) {
  if (unownedPayment === null) return addEntryBatch(firestore, { entryId, entry, ...rest });
  const { fileId = entry.receiptFileId, file = receiptFileOf(), email = 'bruno@gmail.com', markHasEntries = true, extraOverdueMonths = [] } = rest;
  const batch = writeBatch(firestore);
  if (file !== null) addReceipt(batch, firestore, fileId, file);
  batch.set(entryDocOf(firestore, `${unownedPayment.month}_${unownedPayment.recurringBillId}`), unownedPayment);
  for (const [id, document] of extraOverdueMonths) batch.set(overdueMonthDocOf(firestore, id), document);
  batch.set(entryDocOf(firestore, entryId), entry);
  if (markHasEntries) batch.update(allowedEmailDocOf(firestore, email), { hasEntries: true });
  return batch.commit();
}

/**
 * O lote em que o pagamento sem dono `paymentId` ganha o dono: o comprovante novo (`file: null` o deixa de fora), os
 * campos de `owner` e o `hasEntries` de `email`. `deleteContributionId` apaga no mesmo lote a contribuição que vira
 * esse pagamento, sem o comprovante dela, que passa para o pagamento.
 */
export function takeOwnershipBatch(
  firestore: Firestore,
  { paymentId, owner, file = receiptFileOf(), email = 'bruno@gmail.com', deleteContributionId = null }: TakeOwnershipOptions,
) {
  const batch = writeBatch(firestore);
  if (file !== null) addReceipt(batch, firestore, owner.receiptFileId, file);
  batch.update(entryDocOf(firestore, paymentId), owner);
  if (deleteContributionId !== null) batch.delete(entryDocOf(firestore, deleteContributionId));
  batch.update(allowedEmailDocOf(firestore, email), { hasEntries: true });
  return batch.commit();
}

/**
 * O lote que transforma o pagamento `paymentId` numa contribuição: o pagamento perde o dono (`removal`, os campos
 * apagados) e a contribuição `contributionId` nasce com o valor e o comprovante dele.
 */
export function paymentToContributionBatch(firestore: Firestore, { paymentId, removal, contributionId, contribution }: PaymentToContributionOptions) {
  const batch = writeBatch(firestore);
  batch.update(entryDocOf(firestore, paymentId), removal);
  batch.set(entryDocOf(firestore, contributionId), contribution);
  return batch.commit();
}

/**
 * O lote da troca do comprovante como o app grava: cria o registro e o conteúdo novos (`newFile`, o padrão de
 * `newFileId`; `null` deixa os dois de fora, para apontar para um que já existia), atualiza o lançamento com o
 * `receiptFileId` novo e o resto de `changes`, e apaga o registro e o conteúdo antigos (`oldFileId: null` os deixa
 * de fora).
 */
export function replaceReceiptBatch(firestore: Firestore, { entryId, oldFileId, newFileId, changes = {}, newFile = receiptFileOf() }: ReplaceReceiptOptions) {
  const batch = writeBatch(firestore);
  if (newFile !== null) addReceipt(batch, firestore, newFileId, newFile);
  batch.update(entryDocOf(firestore, entryId), { receiptFileId: newFileId, ...changes });
  if (oldFileId !== null) deleteReceipt(batch, firestore, oldFileId);
  return batch.commit();
}

/** O lote da exclusão como o app grava: o lançamento, o registro e o conteúdo do comprovante (`fileId: null` apaga só o lançamento). */
export function deleteEntryBatch(firestore: Firestore, { entryId, fileId }: DeleteEntryOptions) {
  const batch = writeBatch(firestore);
  batch.delete(entryDocOf(firestore, entryId));
  if (fileId !== null) deleteReceipt(batch, firestore, fileId);
  return batch.commit();
}

/**
 * O lote do pagamento de uma conta atrasada como o app grava: o comprovante, o `overduePayment` (`entryId`, id gerado), o
 * `overdueMonths` `paidLater` que aponta para ele e o `hasEntries`; `extraEntries` são trios `[id, lançamento, id do
 * comprovante]` de outros pagamentos do lote, e `extraOverdueMonths` pares `[id, documento]` de outros `overdueMonths`. `entry: null` deixa o pagamento e o comprovante de
 * fora; `overdueMonth: null` deixa o `overdueMonths` de fora. Com `updateOverdueMonth`, o `overdueMonths` já existe (pulado) e vira
 * `paidLater` por um `update` dos campos que o app troca, mais `overdueMonthChanges`.
 */
export function payOverdueBatch(
  firestore: Firestore,
  {
    entryId = 'o1',
    entry = overduePaymentOf(),
    fileId = entry?.receiptFileId,
    file = receiptFileOf(),
    overdueMonth = paidLaterOverdueMonthOf(),
    updateOverdueMonth = false,
    overdueMonthChanges = {},
    extraEntries = [],
    extraOverdueMonths = [],
    email = 'bruno@gmail.com',
    markHasEntries = true,
  }: PayOverdueOptions = {},
) {
  const batch = writeBatch(firestore);
  if (entry !== null) {
    if (file !== null) addReceipt(batch, firestore, fileId, file);
    batch.set(entryDocOf(firestore, entryId), entry);
  }
  if (overdueMonth !== null) {
    const ref = overdueMonthDocOf(firestore, overdueMonthIdOf(overdueMonth));
    const { status, entryId: paidEntryId, createdBy, createdAt } = overdueMonth;
    if (updateOverdueMonth) batch.update(ref, { status, entryId: paidEntryId, createdBy, createdAt, ...overdueMonthChanges });
    else batch.set(ref, overdueMonth);
  }
  for (const [id, document, extraFileId] of extraEntries) {
    addReceipt(batch, firestore, extraFileId, receiptFileOf());
    batch.set(entryDocOf(firestore, id), document);
  }
  for (const [id, document] of extraOverdueMonths) batch.set(overdueMonthDocOf(firestore, id), document);
  if (markHasEntries) batch.update(allowedEmailDocOf(firestore, email), { hasEntries: true });
  return batch.commit();
}

/**
 * O lote que desfaz o pagamento atrasado como o app grava: apaga o `overduePayment`, o comprovante dele e o
 * `overdueMonths` `paidLater`. `entryId: null` deixa o pagamento e o comprovante de fora; `overdueMonthId: null` deixa o
 * `overdueMonths` de fora.
 */
export function deleteOverdueBatch(firestore: Firestore, { entryId = 'o1', fileId = 'fod', overdueMonthId = overdueMonthIdOf() }: DeleteOverdueOptions = {}) {
  const batch = writeBatch(firestore);
  if (entryId !== null) {
    batch.delete(entryDocOf(firestore, entryId));
    deleteReceipt(batch, firestore, fileId);
  }
  if (overdueMonthId !== null) batch.delete(overdueMonthDocOf(firestore, overdueMonthId));
  return batch.commit();
}
