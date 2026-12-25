import { asOwner, assertAccess, bruno, receiptFileOf } from '../setup/index.mjs';

/**
 * A fábrica das linhas de um lote de lançamento: `documentOf` monta o lançamento. Na linha, `entry` e `file` trocam
 * campos do lançamento e do registro; `batch` troca o resto do lote.
 */
export function rowOf(documentOf) {
  return (title, isAllowed, { entry = {}, file = {}, batch = {}, as = bruno, arrange } = {}) => ({
    title,
    isAllowed,
    as,
    arrange,
    batch: { entry: documentOf(entry), file: receiptFileOf(file), ...batch },
  });
}

/** O `run` das linhas de `rowOf`: semeia o que a linha pede (`arrange`) e grava o lote dela com `addBatch`. */
export function runWith(addBatch) {
  return async ({ as, arrange, batch, isAllowed }) => {
    if (arrange) await asOwner(arrange);
    return assertAccess(isAllowed, addBatch(as(), batch));
  };
}
