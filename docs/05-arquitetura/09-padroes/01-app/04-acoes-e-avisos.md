# Ações e avisos

Como uma tela de `apps/mobile` grava, entra ou apaga, e como a pessoa fica sabendo do resultado.

## A tela chama uma ação

**A tela não chama o serviço: chama uma ação (`do*`), criada por `createAsyncAction`, que cuida do
carregamento e do aviso.** Onde o arquivo dela fica está em
[Estrutura](01-estrutura.md#onde-ponho-este-arquivo). Um *hook* pode chamar o serviço direto quando a
tela já mostra a espera e o erro, como o `useReceiptContent`, que lê o comprovante uma vez.

O diagrama a seguir mostra os dois fins de uma ação que pede carregamento e aviso de sucesso: nos
dois, quem chamou recebe uma resposta.

```mermaid
sequenceDiagram
  accTitle: Uma ação, no sucesso e no erro
  participant tela as Tela
  participant acao as Ação (do*)
  participant servico as Serviço
  participant loader as Carregamento
  participant aviso as Aviso
  tela->>acao: chama
  acao->>loader: showLoader()
  acao->>servico: run(params)
  alt sucesso
    servico-->>acao: data
    acao->>aviso: showToast (sucesso)
    acao->>loader: hideLoader()
    acao-->>tela: { data, error: null }
  else erro
    servico-->>acao: lança o erro
    acao->>aviso: showToast (erro)
    acao->>loader: hideLoader()
    acao-->>tela: { data: null, error }
  end
  Note over tela,acao: Nem no erro a ação lança
```

## A ação nunca lança

**Ela devolve `{ data, error }`: quem chama olha o `error`, sem `try` nem `catch`.** O aviso de erro
já apareceu.

```ts
// apps/mobile/src/features/home/pages/PayRecurringBillPage/PayRecurringBillPage.tsx
const { error } = await doSkipOverdueMonth({ bill: billToSkip, month: monthToSkip });
if (error) {
  setIsSkipping(false);
  return;
}
finish();
```

Desistir não é erro: se a pessoa fecha o seletor de contas do Google, o serviço devolve `null`, e a
ação devolve `{ data: null, error: null }`, sem aviso.

## O que a ação pede

**A ação declara a chamada do serviço e o que a pessoa vê enquanto espera e depois.**

```ts
// apps/mobile/src/features/home/utils/actions/doSkipOverdueMonth.ts
export const doSkipOverdueMonth = createAsyncAction({
  run: skipOverdueMonthService,
  shouldShowLoader: true,
  successMessage: ({ bill, month }) => `${bill.name} de ${monthName(month)} pulada.`,
  successAction: ({ bill, month }) => ({
    label: 'Desfazer',
    onPress: () => {
      doUndoSkipOverdueMonth({ bill, month });
    },
  }),
});
```

| Opção | Quando usar |
|---|---|
| `run` | Sempre: a chamada do serviço |
| `shouldShowLoader` | A pessoa precisa esperar, sem fazer outra coisa |
| `successMessage` | O resultado não se vê sozinho |
| `successAction` | O aviso de sucesso leva um botão; pede `successMessage` |

## O erro que a pessoa lê

**Um erro que a pessoa precisa entender é um `AppError`, e o aviso mostra o `userMessage` dele.** O
idioma de cada texto está em [Código em inglês](../04-repositorio/02-codigo-em-ingles.md).

```ts
// apps/mobile/src/shared/services/entry/deleteEntryService.ts
throw new AppError('Entry delete denied', 'Não deu para excluir o lançamento.', 'ENTRY_DELETE_DENIED');
```

O terceiro argumento é opcional, para quem trata o erro pelo tipo.

Qualquer outro erro mostra "Algo deu errado. Tente de novo.". Um código de biblioteca que a pessoa
consegue resolver, como o do Firebase Auth sem conexão, ganha o texto dele na tabela de
`apps/mobile/src/shared/utils/handlerError/errorUserMessage.ts`, não na tela.

## Aviso e carregamento

**Há um aviso e um carregamento para o app inteiro, montados pelo `AppContainer`.** Fora de uma
ação, mude-os pelas funções de `apps/mobile/src/core/utils/storeActions/`, não pela *store*.

| Função | Efeito |
|---|---|
| `showToast(message, kind?, action?)` | Mostra o aviso; o `kind` é `success` (padrão) ou `error` |
| `hideToast()` | Esconde o aviso agora |
| `showLoader()` e `hideLoader()` | Cobrem e descobrem a tela |

O aviso some sozinho em 4 segundos, ou em 6 quando tem botão, para dar tempo de ler e alcançá-lo.
Um aviso novo substitui o anterior e conta o tempo de novo. Tocar no botão também o fecha.

**O aviso surge acima do que está preso ao pé da tela, como a barra das abas e o botão flutuante.** Um componente
novo ali registra a altura com `useBottomAreaWhileFocused`, sem o recuo do sistema, ou o aviso o cobre.

## Testes

**A ação é testada pelo resultado e pelo estado das *stores*.** Exemplo:
`apps/mobile/src/shared/utils/handlerError/createAsyncAction.test.ts`.
