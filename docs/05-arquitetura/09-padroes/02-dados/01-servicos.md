# Serviços do Firestore

Como `apps/mobile` lê e grava o Firestore. As coleções e os campos vêm do
[Modelo de Dados](../../01-sistema/02-dados.md).

## Um serviço por operação

**Um serviço é um arquivo com uma operação do app, em `src/shared/services/<domínio>/`.**

```ts
// apps/mobile/src/shared/services/recurringBill/remove/removeRecurringBillService.ts
export function removeRecurringBillService({ id }: { id: string }) {
  const batch = writeBatch(firestoreDb);
  batch.delete(doc(firestoreDb, 'recurringBills', id));
  return batch.commit();
}
```

Para criar um:

1. **O arquivo**, com a ref montada onde é usada; a que vários serviços usam ganha arquivo, como
   `overdueMonthRef.ts`. Os nomes `xService` e `xQueryService` estão em [Estrutura](../01-app/01-estrutura.md#nomes),
   e `find`, `get` e `ensure`, em [Nomes](../04-repositorio/04-codigo-que-se-explica.md#nomes).
2. **A [regra de segurança](02-regras-de-seguranca.md)**, se a de hoje ainda não deixa ler ou gravar.
3. **O cenário e o [teste de contrato](../03-testes/03-contrato.md)**, que todo serviço tem, no mesmo *commit*.
4. **O uso na tela:** a leitura, pelo [`useRealtime`](#leitura-em-tempo-real); a escrita, por uma [ação `do*`](../01-app/04-acoes-e-avisos.md).

O que vale em todos:

- As instâncias `firestoreDb` e `firebaseAuth` vêm de `src/shared/services/firebase/`. Com
  `EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true`, elas falam com os emuladores do PC.
- Só existe a API modular (`doc(firestoreDb, …)`): a antiga, `firestore()`, saiu da biblioteca.
- **Campo opcional sem valor [não é gravado](../../01-sistema/02-dados.md#convenções), e o que sai do
  documento usa `deleteField()`.** O Firestore recusa `undefined`, e as regras recusam `null`.

## Como gravar

**Escritas que valem juntas vão juntas, num lote ou numa transação.**

| Quando | O quê |
|---|---|
| Um documento só | `addDoc`, `setDoc` ou `updateDoc`; para excluir, um `writeBatch` com um `delete` |
| Várias escritas que valem juntas | Um `writeBatch` |
| A leitura decide a escrita, e a regra não barra a corrida (nome de tag único) | Um `runTransaction` |
| A leitura decide a escrita, e a regra barra a corrida (pagamento do mês) | `getDoc` e `writeBatch` |
| O [comprovante](../../01-sistema/02-dados.md#comprovante) entra ou sai | No lote do lançamento, por `addReceiptToBatch` e `deleteReceiptFromBatch` |

**A exclusão nunca usa `deleteDoc`**, que o lint recusa: no Android (React Native Firebase 27.1.0), ele termina sem
esperar o servidor, e a recusa das regras se perde. O contrato não pega isso, porque o SDK JavaScript espera.

**A consulta filtra por um campo só, e o `resolve` ordena e separa o resto**, como no
`overdueMonthQueryService`: assim ela não pede índice composto. A que combinar filtro e ordem, ou
igualdade num campo e intervalo em outro, leva o índice em `apps/admin/` no mesmo *commit*, porque o
emulador [não o cobra](../03-testes/01-camadas.md#o-que-nenhum-teste-automatizado-garante).

## Leitura em tempo real

**A tela que mostra um dado o escuta, com `useRealtime` e um serviço de leitura.** O serviço só diz
o que escutar (`refs`) e como juntar os dados (`resolve`); quem escuta é o *hook*, pelo
`subscribeToRefs`: ele espera a primeira resposta de todas as refs e, se uma falha, fecha todas. O
diagrama a seguir mostra uma leitura, até a tela sair.

```mermaid
sequenceDiagram
  accTitle: Leitura em tempo real, até a tela sair
  participant tela as Tela
  participant hook as useRealtime
  participant servico as QueryService
  participant banco as Firestore
  tela->>hook: serviço e parâmetros
  hook->>servico: refs(params)
  servico-->>hook: lista de refs
  hook-->>tela: loading
  hook->>banco: onSnapshot por ref
  banco-->>hook: respostas
  alt todas responderam
    hook->>servico: resolve(dados)
    servico-->>hook: resultado
    hook-->>tela: success ou cached, com o dado
  else uma ref falhou
    hook-->>tela: error
  end
  tela-)hook: sai da tela
  hook->>banco: fecha as escutas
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

A tela chama `useRealtime(allowedEmailQueryService, { email })` e recebe o `status` e o `data`. O `resolve` recebe, na ordem das `refs`, `{ id, ...data }` ou `null` (documento) e a lista (consulta).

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
termina quando a rede volta, e um `getDoc` sem cache pode travar. O prazo é da funcionalidade, como em
[Sair da conta](../../../03-funcionalidades/02-suporte/04-notificacoes.md#sair-da-conta).
