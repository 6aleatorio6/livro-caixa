---
name: firestore-services
description: >-
  How apps/mobile reads and writes Firebase: the React Native Firebase 27 modular API only
  (getAuth/getFirestore instances in src/shared/services/firebase), the emulator switch,
  one service per operation, realtime reads with createRealtimeService + useRealtime
  (subscribeToRefs waits for every ref), the find/get/ensure naming, every service's scenarios and
  contract test against the Firebase emulators (pnpm test:contract), the security rules in apps/admin/rules/
  and how they are tested. Use whenever adding or changing a read, a write, a listener, a Firestore
  ref, a scenario, a contract test, a security rule or a receipt's bytes in apps/mobile. Triggers:
  "Firestore", "Firebase", "lê do banco", "grava no banco", "tempo real", "onSnapshot", "cenário",
  "teste de contrato", "test:contract", "regra de segurança", "firestore.rules", "comprovante", "fileContents",
  "emulador".
---

# Firestore services in apps/mobile

Before writing code, read the page the task touches; they own the rules:
`docs/05-arquitetura/09-padroes/02-dados/01-servicos.md` for a service, a write or a realtime read,
`docs/05-arquitetura/09-padroes/02-dados/02-regras-de-seguranca.md` for a security rule or its tests,
`docs/05-arquitetura/09-padroes/03-testes/03-contrato.md` for a scenario or a contract test.
Collection and field names come from `docs/05-arquitetura/01-sistema/02-dados.md`.

The lint (`boundaries/dependencies`) already fails `@react-native-firebase/*` outside `src/shared`
(tests aside), a page or component `.tsx` that imports a `*Service` other than a
`*QueryService`, and `deleteDoc`.

Before a hand mutation of a security rule, read `references/rule-mutation.md`, next to this file.
