import type { Firestore } from 'firebase/firestore';

import { firestoreOf, testEnvironment } from './environment.ts';

// O `uid` do login é o da pessoa (`uid-ana` para ana@gmail.com), a não ser que o teste dê outro.
function uidOf(email: string) {
  return `uid-${email.split('@')[0].toLowerCase()}`;
}

export function signedInAs(email: string, uid = uidOf(email)) {
  return firestoreOf(testEnvironment.authenticatedContext(uid, { email, email_verified: true }));
}

export function signedInWithUnverifiedEmail(email: string) {
  return firestoreOf(testEnvironment.authenticatedContext(uidOf(email), { email, email_verified: false }));
}

export function signedOut() {
  return firestoreOf(testEnvironment.unauthenticatedContext());
}

/** Quem usa o app numa linha de teste: o título o chama por `who`, e `as` abre o banco com o login dele. */
export type Profile = { who: string; as: () => Firestore };

export const bruno = () => signedInAs('bruno@gmail.com');
export const ana = () => signedInAs('ana@gmail.com');

/** Quem está fora: sem sessão, com o e-mail não verificado ou fora da lista. Tudo é recusado. */
export const OUTSIDERS: Profile[] = [
  { who: 'a signed-out person', as: () => signedOut() },
  { who: 'a person with an unverified e-mail', as: () => signedInWithUnverifiedEmail('bruno@gmail.com') },
  { who: 'a person outside the list', as: () => signedInAs('carla@gmail.com') },
];

/** Quem está na lista: Bruno (membro) e Ana (admin). */
export const MEMBERS: Profile[] = [
  { who: 'a member', as: bruno },
  { who: 'the admin', as: ana },
];
