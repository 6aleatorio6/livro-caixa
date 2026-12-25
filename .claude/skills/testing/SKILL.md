---
name: testing
description: >-
  How to write the tests of apps/mobile (Jest with jest-expo and React Native Testing Library 14):
  which layer a behavior goes to (unit, page, contract, rules), page tests whose mocks of useRealtime,
  useAuthState and the services come only from contract-verified scenarios (mockRealtime,
  mockServiceScenario), what deserves a test and what doesn't, how to find the cases from the branches
  and the expected value from the business rule, the edge cases the code itself points to, describe/it
  naming, queries and interactions, render factories, and mocking Firebase in the code that wraps it.
  Use whenever adding or editing a *.test.ts or *.test.tsx in apps/mobile, and when a section of a plan
  says which tests it adds. Triggers: "escreve o teste", "testa isso", "falta teste", "o teste
  quebrou", "teste de página", "mocka o serviço", "jest", "RNTL".
---

# Testing apps/mobile

Read these before writing a test; they own the rules:
`docs/05-arquitetura/09-padroes/03-testes/01-camadas.md` for which layer,
`docs/05-arquitetura/09-padroes/03-testes/02-escrevendo-um-teste.md` for cases, expected value, queries
and page-test mocks, and `docs/05-arquitetura/09-padroes/03-testes/03-contrato.md` for a scenario or a
service. A journey is not a layer: skill `app-journeys`.

The lint already fails a `jest.mock` with one argument, an `it` not starting with "Should",
`it.only`, `toBeTruthy` and `toBeFalsy`.
