# Regras de segurança

Como uma regra do Firestore é escrita e testada. O que cada uma permite está em
`apps/admin/rules/firestore.rules`.

**Tudo o que a regra não libera é negado.** A regra é a única barreira: quem tem uma conta pode
chamar o Firebase direto, sem passar pelas telas do app.

## O que uma regra confere

**A regra confere quem grava, a forma do documento, o que muda e o resto do lote.**

| O quê | Como |
|---|---|
| Quem é | `isInList`, `isOwnEmail` ou `isAdmin`, todas com o e-mail verificado |
| A forma do documento | `keys().hasOnly` e `hasAll`, tipo e limite de cada campo |
| O que muda | `diff(...).affectedKeys().hasOnly` |
| Autor e hora | `request.auth.uid` e `request.time` |
| O resto do lote | `getAfter` e `existsAfter` |

- **A forma é conferida na criação e na troca.** A mesma função serve às duas, como
  `isValidRecurringBill`.
- **Cada regra leva um comentário em pt-BR com o motivo de negócio.** O que ela não garante, e fica
  com o app, também é escrito.
- **Uma escrita pode ler até 10 outros documentos, e um lote inteiro, até 20.** Passar de um dos
  [limites](https://firebase.google.com/docs/firestore/security/rules-conditions) recusa a gravação. A
  regra que lê vários diz no comentário quantos gasta.

## Como vai para o ar

**Só quem desenvolve publica as regras, com o `pnpm rules:publish`.** Ele roda o `pnpm test:rules`, mostra a
diferença para as regras publicadas e só as publica com a palavra `publicar` digitada.

## Como se testa

**Quem muda uma regra roda os dois comandos:** `pnpm test:contract`, com o que os serviços do app
fazem, e `pnpm test:rules`, com o que nenhum serviço faz.

Os testes do `test:rules` ficam em `apps/admin/rules/tests/`, e rodam quatro arquivos por vez, cada um num
projeto próprio do emulador:

- uma pasta por coleção, com um `*.test.ts` por operação, como `allowedEmails/update.test.ts`; em
  `entries`, também por tipo de lançamento, como `entries/payment.test.ts`;
- em `setup/`, o emulador e os dados iniciais, os logins, as refs, os lotes e as funções das linhas
  (`itEach`, `rowsFor`), tudo exportado por `setup/index.ts`.

## Como se prova uma recusa

**Os casos que só mudam o login ou o campo são linhas de uma tabela, um `it` por linha.** A linha
recusada fica ao lado da liberada, que mostra que a recusa não vem de outro erro.

```ts
// apps/admin/rules/tests/allowedEmails/update.test.ts
const cases = [
  { title: 'Should let a member change their own name', as: bruno, email: 'bruno@gmail.com', data: { name: 'Bruno S.' }, isAllowed: true },
  // …
  { title: 'Should not let a member promote themselves', as: bruno, email: 'bruno@gmail.com', data: { isAdmin: true }, isAllowed: false },
];

itEach(cases, ({ as, email, data, isAllowed }) => assertAccess(isAllowed, updateDoc(entryOf(as(), email), data)));
```

- **Uma regra nova começa pelas linhas que falham sem ela,** em geral as liberadas: como tudo é negado
  por padrão, a recusa já passa antes de a regra existir.
- **Por isso, a recusa se prova afrouxando a regra à mão** e vendo a linha dela falhar.
- `OUTSIDERS` traz quem é sempre recusado: sem sessão, com e-mail não verificado e fora da lista.
