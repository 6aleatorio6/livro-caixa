# Navegação protegida

Como `apps/mobile` decide que telas cada pessoa alcança. As regras de quem entra são da página
[Acesso](../../../03-funcionalidades/02-suporte/01-acesso.md); aqui está como o código as cumpre.

## Guardas, não redirecionamentos

**O `apps/mobile/src/app/_layout.tsx` abre cada grupo de telas com um `Stack.Protected`, do
expo-router.** Quando o `guard` muda, as telas que fecharam saem do histórico e aparece a primeira
que abriu. Nenhuma tela navega à mão depois de entrar ou sair.

O `useAccess` entrega o status do acesso e o `isAdmin`. O diagrama a seguir mostra os status e o
que leva de um a outro; a versão mínima fica na frente de todos.

```mermaid
stateDiagram-v2
  accTitle: Status do acesso e a versão mínima na frente
  state "atualização exigida" as atualizar
  state "status do acesso" as acesso {
    [*] --> loading
    loading --> signedOut: sem sessão
    signedOut --> loading: entrou
    loading --> allowed: e-mail na lista
    loading --> denied: fora da lista ou erro até o prazo
    allowed --> denied: saiu da lista
    denied --> allowed: entrou na lista
    allowed --> signedOut: sair
    denied --> signedOut: sair
  }
  [*] --> acesso: app abre
  acesso --> atualizar: versão abaixo da mínima
```

| Estado | Telas abertas |
|---|---|
| Atualização exigida | `update-required` |
| `loading` e `signedOut` | `sign-in` e `test-sign-in` (a entrada das jornadas) |
| `denied` | `no-access` |
| `allowed` | As telas do app; `allowed-emails`, só com `isAdmin` |

## Como o status é decidido

**A função `accessStatusFor` junta a sessão do Firebase com a leitura do e-mail na lista.** O
`useAccess` decide o que fazer quando essa leitura falha.

- **A recusa só vem do servidor.** Sem internet e sem o e-mail no cache do aparelho, o status fica
  em `loading`, sem prazo: o app espera em vez de dizer que a pessoa não tem acesso.
- **Um erro na leitura não troca a pilha.** Depois de `allowed` ou `denied`, o status e o `isAdmin`
  continuam até a nova tentativa responder, e com eles a tela aberta, como a do compartilhamento.
- **Sem nada decidido, o erro tem prazo**, o de [Entrar](../../../03-funcionalidades/02-suporte/01-acesso.md#entrar).
  A pessoa espera em `loading` e, vencido o prazo, vai para `denied`, que é a tela com o Sair.
- **Sair e entrar com a mesma conta** não passa por `loading`: vale a última resposta da lista
  (`allowed` ou `denied`) até a escuta nova responder. Se a última foi um erro, a pessoa espera em
  `loading`, com o mesmo prazo.
- O e-mail é comparado em minúsculas (`allowedEmailId`), como os ids da lista.

## A splash e o `loading`

**A splash cobre a abertura: espera a primeira conferência da versão e, se não há atualização
exigida, o fim do `loading`.** Assim quem já entrou não vê a tela de entrada piscar.

**O `Stack` é desenhado sempre, mesmo por baixo da splash:** sem ele, o expo-router lança erro em quem
tenta navegar.

Ela se esconde uma vez só. Um `loading` posterior, como o de quem acabou de entrar, mantém a pessoa
na tela de entrada, porque a guarda dela vale para `signedOut` e `loading`.

## Onde entra uma tela nova

**Toda tela fica dentro de uma guarda: fora de todas, ela abre para qualquer um.**

```tsx
// apps/mobile/src/app/_layout.tsx
<Stack.Protected guard={guardedStatus === 'allowed'}>
  <Stack.Screen name="(tabs)" />
  {/* … as outras telas do app */}
  <Stack.Protected guard={isAdmin}>
    <Stack.Screen name="allowed-emails" />
  </Stack.Protected>
</Stack.Protected>
```

- Uma tela do app vai dentro da guarda de `allowed`.
- Uma tela só do admin vai na guarda de `isAdmin`, aninhada nela. Quem perde o papel com a tela
  aberta sai dela.
- As guardas leem `guardedStatus`, que é `null` com atualização exigida: assim todas fecham, a de
  entrada inclusive.

## O bloqueio por biometria não é uma guarda

**Ele é um `Modal` em tela cheia (`AppLockedScreen`) por cima da pilha, que continua montada.** O
porquê está no [ADR-0008](../../08-adrs/ADR-0008-bloqueio-biometrico-em-modal.md).

O `Modal` só aparece com o app bloqueado, a primeira conferência da versão feita e `guardedStatus`
igual a `allowed`. Uma tela nova não precisa de nada para ficar coberta; quem muda as guardas mantém
essa condição em dia.

## Testes

**As guardas são testadas no *layout* real, com o `renderRouter` e a sessão e a leitura simuladas;
o status, pela `accessStatusFor`, um caso por resultado.** Exemplos:
`apps/mobile/__tests__/app/_layout.test.tsx` e
`apps/mobile/src/features/auth/utils/accessStatusFor.test.ts`.
