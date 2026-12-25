# Código que se explica

**A estrutura e os nomes explicam o código; o comentário guarda o porquê.** Vale para
`apps/mobile/src`. Nenhum lint confere: é com quem escreve e quem revisa.

## Primeiro, por que está difícil de ler

**Antes de comentar ou de extrair uma função, ache a causa.** Extrair só esconde o trecho atrás de um
nome: se o problema é o formato do código, ele continua lá. Da causa mais comum à mais rara:

| Causa | O que fazer |
|---|---|
| A mesma regra em mais de um lugar | Um lugar só: `isFullyContributed` |
| Decisão no meio da leitura e da escrita | Função pura para a decisão: `shouldLockOnReturn` |
| Garantia que só existe num comentário | Um tipo que a carrega: `isOwnedEntry` estreita para `IOwnedEntry` |
| Valor traduzido por `if`, `switch` ou ternário | Uma tabela: `COLORS_BY_TONE` |
| Valor guardado que dá para calcular | Calcular na hora |
| Estado que aceita combinação inválida | União discriminada: `IAuthState` |
| Aninhamento fundo | Retorno antecipado; na tela, um componente por estado |
| Busca repetida numa lista | `Map` ou `Set`: `splitsByTagId` |
| Nome vago ou enganoso | Renomear |
| Passos difíceis, com a estrutura já certa | Extrair, com o nome do que o trecho faz |

Uma expressão só vira variável com nome. Na tela, o trecho extraído vira um componente em
[arquivo próprio](03-uma-declaracao-por-arquivo.md).

```ts
// apps/mobile/src/features/entries/pages/EntryDetailsPage/EntryDetailsPage.tsx
function detailsOf(entry: IEntry) {
  if (entry.kind === 'contribution') return <ContributionDetails entry={entry} />;
  if (entry.paidBy === null) return <UnownedPaymentDetails entry={entry} />;
  return <EntryDetailsContent entry={entry} />;
}
```

**O teste da extração: quem chama entende a função pelo nome, sem abrir o corpo.** Se precisa abrir,
o trecho volta para onde estava. A função de uma expressão só, com um só uso, também volta. A regra
de negócio pura fica, mesmo com um só uso: é a unidade que o teste cobre.

## Nomes

**O nome diz o que o valor é ou o que a função faz.**

| Caso | Forma | Exemplo |
|---|---|---|
| Booleano (variável, parâmetro, *prop*) | `is`, `has`, `can`, `should`, `was` | `isClosed`, `hasError` |
| *Prop* repassada ao React Native | O nome da biblioteca | `disabled`, `visible` |
| Estado e intenção | Nomes diferentes: `is…` o que é, `shouldBe…` o que vai ser | |
| Condição | Na afirmativa | `isMonthToPay` |
| Lista | Plural do que guarda | `contributions` |
| Mapa | `<valores>By<chave>` | `splitsByTagId` |
| Valor | O que é, não de onde veio | `paidBillIds`, não `result`, `data` ou `next` |
| Número | Com a unidade | `deadlineMs`, `amountCents` |
| O mesmo valor ao longo da cadeia | Um nome só | `startsOn`, do formulário à regra do Firestore |
| Ação | Verbo | `unlockApp` |
| Cálculo puro | Substantivo | `monthSummary` |
| Conferência que lança | `ensure…` | |
| Busca que lança quando não acha | `get…` | `getReceiptContentService` |
| Busca que devolve `null` | `find…` | `findMinimumAppVersionService` |

## Comentários

**O comentário que diz o porquê fica:** a regra de negócio, o que o banco não garante, a ordem que
não pode mudar, o ADR da decisão. O *docblock* de uma declaração exportada segue a mesma regra.

```ts
// apps/mobile/src/features/home/utils/billsToPayOf.ts
// Só o pagamento da conta do mês a marca como paga: o pagamento atrasado é de um mês anterior e não marca.
const paidBillIds = new Set(
```

**O comentário que narra o quê ou o como é um nome que falta.** O rótulo de um trecho, a repetição da
linha de baixo ou o nome dito com outras palavras viram o nome de uma variável, função ou tipo.

- Antes de apagar um comentário, confira que o fato dele passou para um nome. Perder uma restrição é
  pior que manter o comentário.
- Corrija o que já está mexendo; não varra o repositório atrás de nomes ou comentários.
