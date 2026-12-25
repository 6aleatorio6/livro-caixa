# Serviços do Firestore

Como `apps/mobile` lê e grava o Firestore. As coleções e os campos vêm do
[Modelo de Dados](../../01-sistema/02-dados.md).

## Um serviço por operação

**Um serviço é um arquivo com uma operação do app, em `src/shared/services/<domínio>/`.**

```ts
// apps/mobile/src/shared/services/recurringBill/remove/removeRecurringBillService.ts
export function removeRecurringBillService({ id }: { id: string }) {
  return deleteDoc(doc(firestoreDb, 'recurringBills', id));
}
```

- Os nomes `xService` e `xQueryService` estão em [Estrutura](../01-app/01-estrutura.md), e `find`,
  `get` e `ensure`, em [Nomes](../04-repositorio/04-codigo-que-se-explica.md#nomes).
- As instâncias `firestoreDb` e `firebaseAuth` vêm de `src/shared/services/firebase/`. Com
  `EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true`, elas falam com os emuladores do PC.
- Só existe a API modular (`doc(firestoreDb, …)`): a antiga, `firestore()`, saiu da biblioteca.
- A ref é montada onde é usada. A que vários serviços usam ganha arquivo, como `overdueMonthRef.ts`.
- **Campo opcional sem valor [não é gravado](../../01-sistema/02-dados.md#convenções), e o que sai do
  documento usa `deleteField()`.** O Firestore recusa `undefined`, e as regras recusam `null`.

## Como gravar

**Escritas que valem juntas vão juntas, num lote ou numa transação.**

| Quando | O quê |
|---|---|
| Um documento só | `addDoc`, `setDoc`, `updateDoc` ou `deleteDoc` |
| Várias escritas que valem juntas | Um `writeBatch` |
| A leitura decide a escrita, e a regra não barra a corrida (nome de tag único) | Um `runTransaction` |
| A leitura decide a escrita, e a regra barra a corrida (pagamento do mês) | `getDoc` e `writeBatch` |
| O [comprovante](../../01-sistema/02-dados.md#comprovante) entra ou sai | No lote do lançamento, por `addReceiptToBatch` e `deleteReceiptFromBatch` |

**A consulta filtra por um campo só, e o `resolve` ordena e separa o resto**, como no
`overdueMonthQueryService`: assim ela não pede índice composto. A que combinar filtro e ordem, ou
igualdade num campo e intervalo em outro, leva o índice em `firebase/` no mesmo *commit*, porque o
emulador [não o cobra](../03-testes/01-camadas.md#o-que-nenhum-teste-automatizado-garante).

## Leitura em tempo real

**A tela que mostra um dado o escuta, com `useRealtime` e um serviço de leitura.** O serviço só diz
o que escutar (`refs`) e como juntar os dados (`resolve`); quem escuta é o *hook*. O diagrama a seguir
mostra uma leitura, da tela ao `onSnapshot`, até a tela sair.

```mermaid
sequenceDiagram
  accTitle: Leitura em tempo real, da tela ao onSnapshot
  participant tela as Tela
  participant hook as useRealtime
  participant servico as QueryService
  participant sub as subscribeToRefs
  participant banco as Firestore
  tela->>hook: serviço e parâmetros
  hook->>servico: refs(params)
  servico-->>hook: lista de refs
  hook-->>tela: loading
  hook->>sub: escuta as refs
  sub->>banco: onSnapshot por ref
  banco-->>sub: respostas
  Note over sub: espera a primeira<br/>resposta de todas
  alt todas responderam
    sub-->>hook: dados de todas
    hook->>servico: resolve(dados)
    servico-->>hook: resultado
    hook-->>tela: success ou cached, com o dado
  else uma ref falhou
    sub->>banco: fecha as escutas
    sub-->>hook: erro
    hook-->>tela: error
  end
  tela-)hook: sai da tela
  hook->>sub: fecha a escuta
```

```ts
// apps/mobile/src/shared/services/allowedEmail/query/allowedEmailQueryService.ts
export const allowedEmailQueryService = createRealtimeService({
  refs: ({ email }: { email: string | null }) =>
    email ? [doc(firestoreDb, 'allowedEmails', allowedEmailId(email))] : [],
  resolve: ([allowedEmail]): IAllowedEmail | null =>
    allowedEmail
      ? { name: allowedEmail.name ?? null, uid: allowedEmail.uid ?? null, isAdmin: allowedEmail.isAdmin }
      : null,
});
```

```ts
// apps/mobile/src/features/settings/pages/ChangeNamePage/ChangeNamePage.tsx
const { status, data: person } = useRealtime(allowedEmailQueryService, { email });
```

O `resolve` recebe, na ordem das `refs`, `{ id, ...data }` ou `null` (documento) e a lista (consulta).

| `status` | O que a tela recebe |
|---|---|
| `idle` | Sem dado: `refs` veio vazia, porque falta um parâmetro |
| `loading` | Sem dado: falta a primeira resposta |
| `cached` | O dado do aparelho, que pode estar atrás do servidor |
| `success` | O dado do servidor |
| `error` | Sem dado e sem aviso: a tela mostra o estado de erro |

- Depois da primeira entrega, a mudança em qualquer ref entrega de novo.
- Trocar o parâmetro (outro mês) fecha a escuta e abre outra. Até ela responder, o estado é
  `loading`, nunca o dado do outro mês. Só quem volta ao parâmetro da última resposta a recebe na
  hora, como quem [entra com a mesma conta](../01-app/05-navegacao-protegida.md#como-o-status-é-decidido).
- No erro, o *hook* escuta de novo depois de 2 s, 5 s, 15 s e então a cada 30 s.

## Sem internet

**O que não pode segurar a pessoa espera a rede com prazo, por `resultWithinDeadline`:** uma escrita só
termina quando a rede volta, e um `getDoc` sem cache pode ficar esperando. Cada passo de rede da saída
da conta desiste em 3 s; o prazo da [versão mínima](../../../03-funcionalidades/02-suporte/01-acesso.md#versão-mínima) está no Acesso.

## Testes

**Todo serviço tem cenário e [teste de contrato](../03-testes/03-contrato.md), no mesmo *commit*.**
