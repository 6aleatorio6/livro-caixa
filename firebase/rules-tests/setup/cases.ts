import { it } from 'node:test';

import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import type { Firestore } from 'firebase/firestore';

import type { SeededEntryId } from './documents.ts';
import { OUTSIDERS, ana, bruno } from './profiles.ts';
import type { Profile } from './profiles.ts';

/** O que toda linha de acesso carrega. */
export type AccessRow = { title: string; as: () => Firestore; isAllowed: boolean };

/** O lançamento de cada lado nas linhas de `entryRowsFor`: o do autor e o de outra pessoa. */
type EntryIds = { own: SeededEntryId; other: SeededEntryId };

/** As contas avulsas e os pagamentos semeados, o do Bruno e o da Ana. */
export const ONE_OFF_IDS: EntryIds = { own: 'bruno1', other: 'ana1' };
export const PAYMENT_IDS: EntryIds = { own: '2026-10_luz', other: '2026-10_aluguel' };

/**
 * Uma linha por perfil para a mesma operação: `action` completa o título ("read the tags") e `rest`
 * são os campos que a linha carrega (`data`, `id`).
 */
export function rowsFor(profiles: Profile[], action: string, isAllowed: boolean): AccessRow[];
export function rowsFor<Rest>(profiles: Profile[], action: string, isAllowed: boolean, rest: Rest): (AccessRow & Rest)[];
export function rowsFor(profiles: Profile[], action: string, isAllowed: boolean, rest = {}) {
  return profiles.map(({ who, as }) => ({ title: `Should${isAllowed ? '' : ' not'} let ${who} ${action}`, as, isAllowed, ...rest }));
}

/**
 * Os perfis de `entries/update` e `entries/delete`: só o autor (Bruno) mexe no lançamento dele; outro membro
 * no do outro, o admin no de um membro e quem está fora são recusados. `rest` são os campos de cada linha.
 */
export function entryRowsFor<Rest extends object>(action: string, rest: Rest, ids: EntryIds) {
  const author = { who: 'the author', as: bruno };
  const other = { who: 'a member, on the entry of another person,', as: bruno };
  const admin = { who: 'the admin, on the entry of a member,', as: ana };
  return [
    ...rowsFor([author], `${action} the entry`, true, { id: ids.own, ...rest }),
    ...rowsFor([other], `${action} the entry`, false, { id: ids.other, ...rest }),
    ...rowsFor([admin], `${action} the entry`, false, { id: ids.own, ...rest }),
    ...rowsFor(OUTSIDERS, `${action} an entry`, false, { id: ids.own, ...rest }),
  ];
}

/** O caso é liberado (`true`) ou recusado (`false`) pelas regras. */
export function assertAccess(isAllowed: boolean, operation: Promise<unknown>) {
  return isAllowed ? assertSucceeds(operation) : assertFails(operation);
}

/**
 * Um `it` por linha da tabela: o `node:test` não tem `it.each`. O título de cada linha diz o que ela
 * prova, e `run` recebe a linha.
 */
export function itEach<Row extends { title: string }>(rows: Row[], run: (row: Row) => Promise<unknown>) {
  for (const row of rows)
    it(row.title, async () => {
      await run(row);
    });
}
