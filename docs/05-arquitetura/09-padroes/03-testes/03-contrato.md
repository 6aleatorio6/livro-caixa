# O teste de contrato

**O serviço de verdade roda contra os emuladores do Firebase, com as regras de segurança, e entrega
o que os cenários dizem.** É o que o teste de *endpoint* é num *back-end*. O porquê está no
[ADR-0004](../../08-adrs/ADR-0004-mock-conferido-por-contrato.md).

O diagrama a seguir mostra o cenário escrito uma vez e usado por dois testes.

```mermaid
flowchart TD
  accTitle: Um cenário, dois testes
  scenario["Cenário do serviço"]
  scenario -->|"prepara e confere"| contract["Teste de contrato"]
  scenario -->|"vira o mock"| page["Teste de página"]
  contract -->|"roda o serviço real"| firebase[("Emuladores")]
```

## Os cenários

**Um cenário é um caso de um serviço, em `<serviço>.scenarios.ts`, ao lado dele.** O tipo é o
`IServiceScenario` (`apps/mobile/src/shared/types/testing/ServiceScenario.ts`), por `satisfies`, que
guarda o tipo próprio de cada caso.

| Campo | O que diz |
|---|---|
| `signedInAs` | A conta de teste que chama; `null` sem sessão |
| `given` | Os documentos gravados antes, por caminho, sem passar pelas regras |
| `fileContentsGiven` | Os ids dos comprovantes gravados antes. Os bytes não vão no `given`: o teste de página não carrega o `Bytes` nativo |
| `input` | Os parâmetros da leitura, ou os argumentos em tupla (`[]` sem nenhum) |
| `result` | O que o serviço entrega |
| `afterChange` | Só leitura em tempo real: o que muda no banco (`null` apaga) e o que ela entrega depois |

```ts
// apps/mobile/src/shared/services/allowedEmail/query/allowedEmailQueryService.scenarios.ts
emailRemovedWhileOpen: {
  signedInAs: BRUNO,
  given: BRUNO_IN_THE_LIST,
  input: { email: BRUNO },
  result: BRUNO_PERSON,
  afterChange: { write: { [`allowedEmails/${BRUNO}`]: null }, result: null },
},
```

- **Para cada valor que um mock devolve,** o contrato mostra o serviço real devolvendo esse valor.
- **Para cada chamada que a página faz,** o contrato chama o serviço com a mesma entrada.
- **Um caso que falta** (um mês sem lançamentos) vira cenário antes de a página usá-lo.
- **O `result` de um objeto traz só os campos que as telas leem.** Se o serviço entrega mais, a
  comparação é `toMatchObject`. O campo que uma tela passa a ler entra nele: sem isso, o teste de
  página recebe `undefined`.
- **A recusa** fica em outro grupo, como `createTagRejectedScenarios`, com o `code` e o `userMessage`.
- **O que só o contrato quer saber**, como a mesma conta voltar com o mesmo `uid`, é um `it` comum.

## O teste

**O teste prepara o cenário, chama o serviço e compara o que ele entrega.**

```ts
// apps/mobile/src/shared/services/allowedEmail/query/allowedEmailQueryService.contract.test.ts
await arrangeScenario(scenario);
const reading = listenTo(allowedEmailQueryService, scenario.input);

expect(await reading.next()).toEqual(scenario.result);
if (scenario.afterChange) {
  await writeWithoutRules(scenario.afterChange.write);
  expect(await reading.next()).toEqual(scenario.afterChange.result);
}
```

- **Cada cenário vira um caso,** pelo `it.each(scenarioEntries(…))`.
- **Quem grava também confere o banco depois,** com `readWithoutRules`.
- **Cada teste começa sem sessão, sem contas e com o banco vazio.**
- **Todo serviço tem contrato.** `serviceContracts.test.ts` falha quando falta. A exceção é o que não
  roda fora do celular (o login pelo Google), numa lista com o motivo.

## Como roda

**`pnpm test:contract` sobe emuladores só dele,** no projeto `demo-livro-caixa`, e uma rodada leva uns
20 segundos. Ele roda com a pilha das [jornadas](04-jornadas.md) no ar, sem tocar nas contas dela, mas
não junto com [as regras e as migrações](01-camadas.md#os-comandos). Não divide os emuladores das
jornadas porque o login do Firebase não diz a qual projeto pertence.

**O SDK JavaScript faz o papel do React Native Firebase,** que só roda no celular. A troca é feita em
`apps/mobile/jest.contract.config.mjs`: o código do serviço é o mesmo. Um produto novo do Firebase
entra ali, com a instância em `apps/mobile/src/shared/testing/contract/firebase/`, junto com o
primeiro serviço que o usa.

### O que difere do celular

**O que é do SDK nativo ou do aparelho, o contrato não prova.**

| O quê | No contrato |
|---|---|
| Código de erro do Firestore | `permission-denied`; no celular, `firestore/permission-denied`. Os do Auth são iguais nos dois |
| Cache | O do aparelho, e quando o dado vem dele, ficam de fora |
| E-mail no Auth | O emulador o guarda em minúsculas |
| Leitura de arquivo | O `File` do Expo é trocado por um que lê do disco |

## Referências

- J. B. Rainsberger,
  [Who tests the contract tests?](https://blog.thecodewhisperer.com/permalink/who-tests-the-contract-tests):
  base das duas garantias dos [cenários](#os-cenários).
- Martin Fowler, [ContractTest](https://martinfowler.com/bliki/ContractTest.html): o contrato confere
  que o mock responde como o serviço. Ele o roda no ritmo do serviço de terceiros; aqui o serviço é do
  app, e o contrato roda a cada mudança.
- Google Cloud, [Use Firestore emulator locally](https://docs.cloud.google.com/firestore/docs/emulator):
  base da lacuna do [índice composto](01-camadas.md#o-que-nenhum-teste-automatizado-garante): "the
  emulator does not track composite indexes and instead will execute any valid query".
