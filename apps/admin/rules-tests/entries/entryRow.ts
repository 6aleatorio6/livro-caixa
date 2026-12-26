import type { DocumentData, Firestore } from 'firebase/firestore';

import { asOwner, assertAccess, bruno, receiptFileOf } from '../setup/index.ts';
import type { AccessRow, OwnerWrite } from '../setup/index.ts';

/** Uma linha de um lote de lançamento; `arrange` semeia, antes do lote, o que só ela precisa. */
type EntryRow<Batch> = AccessRow & { arrange?: OwnerWrite; batch: Batch };

/** O que uma linha troca do padrão: o lote do Bruno, sem nada semeado a mais. */
export type RowChanges<Batch> = { entry?: DocumentData; file?: DocumentData; batch?: Batch; as?: () => Firestore; arrange?: OwnerWrite };

/**
 * A fábrica das linhas de um lote de lançamento: `documentOf` monta o lançamento. Na linha, `entry` e `file` trocam
 * campos do lançamento e do registro; `batch` troca o resto do lote.
 */
export function rowFactoryOf<Batch extends object>(documentOf: (overrides: DocumentData) => DocumentData) {
  return (title: string, isAllowed: boolean, { entry = {}, file = {}, batch, as = bruno, arrange }: RowChanges<Batch> = {}): EntryRow<Batch> => ({
    title,
    isAllowed,
    as,
    arrange,
    batch: Object.assign({ entry: documentOf(entry), file: receiptFileOf(file) }, batch),
  });
}

/** O `run` das linhas de `rowFactoryOf`: semeia o que a linha pede (`arrange`) e grava o lote dela com `addBatch`. */
export function runWith<Batch>(addBatch: (firestore: Firestore, batch: Batch) => Promise<void>) {
  return async ({ as, arrange, batch, isAllowed }: EntryRow<Batch>) => {
    if (arrange) await asOwner(arrange);
    return assertAccess(isAllowed, addBatch(as(), batch));
  };
}
