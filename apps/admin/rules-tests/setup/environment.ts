import { readFileSync } from 'node:fs';
import { after, before, beforeEach } from 'node:test';

import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import type { RulesTestContext, RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { setDoc, writeBatch } from 'firebase/firestore';
import type { DocumentData, Firestore } from 'firebase/firestore';

import { addReceipt } from './batches.ts';
import { SEEDED_BILL, SEEDED_TAG, overdueMonthIdOf, oneOffBillOf, overduePaymentOf, paidLaterOverdueMonthOf, receiptContentOf, receiptFileOf, recurringPaymentOf, skippedOverdueMonthOf } from './documents.ts';
import { overdueMonthDocOf, entryDocOf, allowedEmailDocOf, fileContentOf, fileOf, recurringBillOf, tagsDocOf } from './refs.ts';

// O ambiente dos testes das regras: cada arquivo `*.test.ts` importa o `setup/`, que liga os emuladores
// do Firestore (`pnpm test:rules`, no PC, que tem o Java) e semeia a lista antes de cada caso. Os
// arquivos rodam em paralelo, no mesmo emulador, e cada um apaga o banco a cada caso: por isso cada um
// usa um projeto só seu (o `node --test` dá um processo a cada arquivo). Com o prefixo `demo-`, os
// emuladores do Firebase nunca alcançam um projeto real.
export let testEnvironment: RulesTestEnvironment;

/** O que se grava por fora das regras (`asOwner`). */
export type OwnerWrite = (firestore: Firestore) => Promise<unknown>;

/** O banco de um contexto de teste. */
export function firestoreOf(context: RulesTestContext): Firestore {
  // A biblioteca devolve o tipo do SDK antigo (compat); as funções modulares aceitam o mesmo objeto.
  return context.firestore() as unknown as Firestore;
}

before(async () => {
  testEnvironment = await initializeTestEnvironment({
    projectId: `demo-livro-caixa-${process.pid}`,
    firestore: { rules: readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8') },
  });
});

// Ana (admin) e Bruno (membro) já entraram, então têm o `uid` do login gravado; Davi (membro com
// lançamentos) está na lista e ainda não entrou, sem `uid`. Carla não está. Os documentos de
// `settings/tags` (uma tag, Casa) e de `recurringBills/internet`, `aluguel` e `luz` ficam semeados para os casos de
// leitura, de mudança e de exclusão.
beforeEach(async () => {
  await testEnvironment.clearFirestore();
  await asOwner(async (firestore) => {
    const batch = writeBatch(firestore);
    batch.set(allowedEmailDocOf(firestore, 'ana@gmail.com'), { name: 'Ana', uid: 'uid-ana', isAdmin: true, hasEntries: false });
    batch.set(allowedEmailDocOf(firestore, 'bruno@gmail.com'), { name: 'Bruno', uid: 'uid-bruno', isAdmin: false, hasEntries: false });
    batch.set(allowedEmailDocOf(firestore, 'davi@gmail.com'), { name: 'Davi', isAdmin: false, hasEntries: true });
    batch.set(tagsDocOf(firestore), { items: { t1: { ...SEEDED_TAG } } });
    batch.set(recurringBillOf(firestore, 'internet'), { ...SEEDED_BILL });
    batch.set(recurringBillOf(firestore, 'aluguel'), { ...SEEDED_BILL, name: 'Aluguel' });
    batch.set(recurringBillOf(firestore, 'luz'), { ...SEEDED_BILL, name: 'Luz' });
    // Uma conta avulsa de cada um, com o registro e o conteúdo do comprovante, para `get`, `update` e `delete`.
    addReceipt(batch, firestore, 'fana1', receiptFileOf({ uploadedBy: 'uid-ana' }));
    batch.set(entryDocOf(firestore, 'ana1'), oneOffBillOf({ paidBy: 'uid-ana', receiptFileId: 'fana1' }));
    addReceipt(batch, firestore, 'fbruno1', receiptFileOf());
    batch.set(entryDocOf(firestore, 'bruno1'), oneOffBillOf({ paidBy: 'uid-bruno', receiptFileId: 'fbruno1' }));
    // Um pagamento de conta recorrente de cada um, no mês 2026-10 (o da Ana é do aluguel, o do Bruno da luz;
    // `internet` fica livre para o pagamento novo), para o segundo pagamento, o `update` e o `delete`.
    addReceipt(batch, firestore, 'fpana', receiptFileOf({ uploadedBy: 'uid-ana' }));
    batch.set(entryDocOf(firestore, '2026-10_aluguel'), recurringPaymentOf({ recurringBillId: 'aluguel', name: 'Aluguel', paidBy: 'uid-ana', receiptFileId: 'fpana' }));
    addReceipt(batch, firestore, 'fpbruno', receiptFileOf());
    batch.set(entryDocOf(firestore, '2026-10_luz'), recurringPaymentOf({ recurringBillId: 'luz', name: 'Luz', paidBy: 'uid-bruno', receiptFileId: 'fpbruno' }));
    await batch.commit();
  });
});

after(() => testEnvironment.cleanup());

/** O registro e o conteúdo de um comprovante, gravados juntos como o lote do app os deixa. */
export function seedReceipt(firestore: Firestore, id: string, overrides: DocumentData = {}) {
  const file = receiptFileOf(overrides);
  return Promise.all([setDoc(fileOf(firestore, id), file), setDoc(fileContentOf(firestore, id), receiptContentOf(file.sizeBytes))]);
}

/** Grava ou muda a lista por fora das regras, como quem administra pelo console. */
export function asOwner(write: OwnerWrite) {
  return testEnvironment.withSecurityRulesDisabled(async (context) => {
    await write(firestoreOf(context));
  });
}

/** O mês pulado da internet do mês anterior, gravado por fora das regras. */
export function seedSkippedMonth(firestore: Firestore, overrides: DocumentData = {}) {
  const overdueMonth = skippedOverdueMonthOf(overrides);
  return setDoc(overdueMonthDocOf(firestore, overdueMonthIdOf(overdueMonth)), overdueMonth);
}

/**
 * O pagamento atrasado do Bruno (`o1`, com o comprovante `fod`) e o `overdueMonths` `paidLater` que aponta para ele,
 * gravados por fora das regras.
 */
export function seedOverduePayment(firestore: Firestore) {
  const paidLater = paidLaterOverdueMonthOf();
  return Promise.all([
    seedReceipt(firestore, 'fod'),
    setDoc(entryDocOf(firestore, 'o1'), overduePaymentOf({ receiptFileId: 'fod' })),
    setDoc(overdueMonthDocOf(firestore, overdueMonthIdOf(paidLater)), paidLater),
  ]);
}
