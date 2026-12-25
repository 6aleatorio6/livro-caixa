# Detalhes do lançamento (`/entries/[id]`)

Tela: [EntryDetailsPage.tsx](../../../apps/mobile/src/features/entries/pages/EntryDetailsPage/EntryDetailsPage.tsx).
Doc:
[Detalhes do lançamento](../../../docs/03-funcionalidades/01-principal/07-detalhes-do-lancamento.md).

## Chegar

- Toque na linha paga do Início (`scrollUntilVisible` antes).
- Para ver como outro membro (sem Alterar nem Excluir), abra como `member` a Luz que a Ana pagou.
- O comprovante em tela cheia: "Comprovante: <arquivo>. Ver". No PDF, `scrollUntilVisible` até
  "2 de 2"; "Fechar" volta à folha.

## Cenários de dados

- `seedEntryDetails`: a Luz paga pela Ana, com `comprovante-luz.pdf` de duas páginas, e o Conserto da
  geladeira do Bruno, com `recibo-conserto.jpg`.
- Só este seed grava o conteúdo dos comprovantes dos lançamentos que mostra. Nos outros, o "Ver"
  responde "O comprovante não foi encontrado."

## Armadilhas

- O `seedEntryDetails` já dá os nomes da Ana e do Bruno, sem eles terem entrado; o que cada seed
  dá está em [Início](../home/HomePage.md).
