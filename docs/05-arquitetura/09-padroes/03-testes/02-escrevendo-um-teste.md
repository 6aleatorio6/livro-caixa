# Escrevendo um teste

**Antes de escrever um teste, responda: que bug ele pegaria?** Sem resposta, não há teste. A camada
é escolhida em [Em que camada testar](01-camadas.md), que tem [os comandos](01-camadas.md#os-comandos).

## Os casos e o valor esperado

**Os casos saem do código:** cada `if`, `&&`, `||`, ternário, retorno antecipado e `.filter` é um
ponto em que a lógica se divide.

**O valor esperado sai da regra de negócio, e não do código.** Ex.:
[Acesso](../../../03-funcionalidades/02-suporte/01-acesso.md) diz que só a resposta de que o e-mail não
está na lista leva à tela de aguardando permissão. Por isso, com o e-mail faltando só no cache do
celular, o esperado é esperar:

```ts
// apps/mobile/src/features/auth/utils/accessStatusFor.test.ts
expect(accessStatusFor(signedIn, allowedEmail('cached', null))).toBe('loading');
```

Um `expect` tirado do código só fotografa o que ele faz, com o bug junto. Se a regra e o código
divergem, o código está errado.

| Sinal no código | Borda a testar |
|---|---|
| `if (!x) return` | `x` vazio: nada é chamado |
| `list[0]`, o último item | Lista vazia, o primeiro e o último |
| `await` num toque | O estado antes da resposta, com uma promessa resolvida à mão |
| `trim()`, `toLowerCase()` | A entrada que precisa disso |

## O que testar

**Cada tipo de código é testado pelo que mostra ou decide.**

| O quê | O que o teste confere |
|---|---|
| Página | O que a pessoa vê em cada cenário, o que o toque chama e a mudança com a tela aberta |
| Componente | A interação e a *prop* que muda o que aparece |
| Formulário | [As regras e o envio](../01-app/03-formularios.md#testes) |
| *Store* e *timer* | O estado depois da ação, a troca pelo tempo e o caso de borda |

## O que não testar

**Fica de fora o teste que não pegaria um bug do app:**

- Componente sem lógica, "renderiza sem quebrar" e texto fixo de tela.
- O contrato da biblioteca (react-hook-form, Firestore, expo-router).
- Detalhe interno, como o formato do estado, e o estado inicial vazio de um formulário ou *store*.
- Serviço com o Firebase mockado: quem o prova é o [contrato](03-contrato.md), salvo
  [a resposta que só o SDK nativo dá](#o-código-que-embrulha-o-firebase).

## Nomes e lugar

**O teste fica ao lado do código, menos em `src/app`:** o Metro empacota todo arquivo dali como rota, e
o teste de rota ou *layout* vai para `apps/mobile/__tests__/app/`, no mesmo caminho.

- O `describe` leva o nome do que se testa, e o `it` começa com "Should", os dois em inglês.
- Um `describe` dentro de outro só agrupa 3 casos ou mais com o mesmo gatilho.
- Cada `it` prepara, age e confere o que se vê: a tela ou o que foi chamado.

## Consultas e render

**A tela é conferida com `toBeOnTheScreen`, ou com o matcher que diz o que se espera.** O lint recusa
`toBeTruthy` e `toBeFalsy`, e também o `it.only`, que deixaria os outros testes sem rodar.

- Na Testing Library 14, espere o `render` e o `renderHook` com `await`. A consulta é pelo `screen`.
- A preferência é `getByRole`, `getByLabelText`, `getByPlaceholderText`, `getByText` e `getByTestId`.
- O toque é pelo `userEvent`, e o `fireEvent`, só no que ele não faz. O que demora a aparecer usa
  `findBy`, e a ausência, `queryBy`.
- Render repetido vira uma função com os valores do caso comum e um objeto de trocas:

```tsx
// apps/mobile/src/shared/components/Button/Button.test.tsx
async function renderButton(overrides: { disabled?: boolean; isLoading?: boolean } = {}) {
  const onPress = jest.fn();
  await render(<Button label="Entrar com Google" onPress={onPress} {...overrides} />);
  return { onPress };
}
```

## Testes de página

**Todo valor que um mock devolve vem de um [cenário](03-contrato.md#os-cenários).** Os ajudantes
estão em `apps/mobile/src/shared/testing/`.

| O que a tela usa | No teste |
|---|---|
| Leitura em tempo real | `mockRealtime`, com um cenário ou um estado sem dado (`idle`, `loading`, `error`) |
| Mudança com a tela aberta | `applyChange(serviço)`, dentro de `act`: entrega o `afterChange` |
| Serviço chamado | `mockServiceScenario`, ou `mockServiceRejection` com um cenário de recusa |
| Sessão | `useAuthState` mockado, com `signedInAuthState` de um cenário de entrada |

```tsx
// apps/mobile/__tests__/app/_layout.test.tsx
await act(async () => realtime.applyChange(allowedEmailQueryService));

expect(await screen.findByText('Sem acesso')).toBeOnTheScreen();
```

- **Todo `jest.mock` tem fábrica,** até o de um serviço de leitura (um objeto vazio): sem ela o Jest
  carrega o módulo real, e o React Native Firebase não roda ali.
- **O `beforeEach` chama `jest.clearAllMocks()`:** a fábrica roda uma vez por arquivo, e as chamadas de
  um teste contariam no seguinte.
- **A recusa nunca é um `AppError` montado no teste:** o cenário é o que o contrato viu.
- **A tela lê com a entrada do cenário.** Outro parâmetro, ou um serviço sem mock, derruba o teste.
- **O `mockRealtime` não entrega `cached`.** A tela que reage a ele mocka o `useRealtime` direto, com o
  resultado do cenário (`ChangeNamePage.test.tsx`).
- **O teste confere a chamada**, com `toHaveBeenCalledWith(...scenario.input)`. Um `expect` dentro do
  mock sumiria no aviso do `createAsyncAction`, e o teste passaria.
- **Serviço sem entrada** usa `toHaveBeenCalledTimes(1)`: a ação o chama com um `undefined`.
- **Serviço sem contrato**, como o login pelo Google, usa valores escritos no teste, e um comentário diz por quê.

## O código que embrulha o Firebase

**Só os testes destes mockam as funções do Firebase:** `subscribeToRefs`, `useRealtime`, `useAuthState` e
`useAccess`, que os usa. Um formato do SDK nativo que quebrou o app vira um deles.

- **O teste monta os *snapshots* e confere a lógica do app,** como esperar todas as leituras responderem.
- **A exceção é a resposta que só o SDK nativo dá:** o `payRecurringBillService.test.ts` mocka o
  `firestore/permission-denied`, que [no contrato vem sem o prefixo](03-contrato.md#o-que-difere-do-celular).
