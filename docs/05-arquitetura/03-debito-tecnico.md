# Débito Técnico

**O que o código faz de um jeito mais complicado do que precisa, com o custo medido e a saída
escolhida.** Cada item diz quando sai: nenhum entra num branch que já mexe no mesmo lugar por outro
motivo.

## O pagamento sem dono fica entre os lançamentos

Quando a primeira contribuição chega a um mês ainda sem pagamento, nasce em `entries` um pagamento
sem `paidBy`, sem `amountCents` e sem `receiptFileId`. Ele não é dinheiro: só guarda o mês da conta
e as cópias do nome, da tag e do previsto, para as contribuições apontarem para ele. O diagrama a
seguir compara o caminho de hoje com o da saída escolhida.

```mermaid
flowchart TD
  accTitle: Para onde as contribuições apontam, hoje e com a saída
  subgraph saida["Com a saída"]
    daSaida["Contribuições do mês"] -->|"apontam para"| id["Id do mês, sem documento"]
    id -->|"alguém paga o mês"| comum["Pagamento comum, nesse id"]
  end
  subgraph hoje["Hoje"]
    deHoje["Contribuições do mês"] -->|"apontam para"| semDono["Pagamento sem dono"]
    semDono -->|"alguém paga o mês"| comDono["O mesmo documento, com dono"]
  end
```

- **Custo, medido em 20/11/2026:** 29 arquivos do app tratam o caso, fora os testes, com 20
  checagens de "tem dono?" (`isOwnedEntry`, `isUnownedPayment`), uma folha de detalhes própria
  (`UnownedPaymentDetails`) e tipos separados (`OwnedEntry`, `UnownedPaymentEntry`,
  `AuthoredEntry`). As regras têm um validador só para ele e ramos próprios para criar, ganhar dono,
  perder dono e excluir.
- **Saída:** a contribuição aponta para o id que o pagamento do mês tem (`2026-11_luz`), exista ele ou
  não. Sem pagamento, o mês aparece como a pagar, pelo que falta; com ele, as contribuições passam a
  ser dele sem mudar. `entries` fica só com lançamentos que têm dono, e uma
  [migração](02-operacao/01-migracoes-de-dados.md) apaga os pagamentos sem dono.
- **O que se perde nas cópias:** no mês só com contribuições, o nome, a tag, o vencimento e o previsto
  vêm da conta como ela está, e não mais congelados na primeira contribuição.
- **O que se perde nas regras:** elas deixam de barrar pular ou pagar depois um mês com contribuições,
  porque não fazem consulta e nada existe no id do mês. O app esconde as duas ações nesse mês.
- **O que muda para quem usa:** nada.
- **Quando:** num trabalho próprio. Ele mede de novo os arquivos, as checagens e as linhas das regras,
  antes e depois.

O que ficou de fora:

| Alternativa | Por que perdeu |
|---|---|
| Guardar o mês com contribuições na coleção dos meses atrasados, com um estado próprio e as cópias | Seria o mesmo pagamento sem dono em outra coleção, mudando de coleção quando alguém paga |
| Separar as contribuições numa coleção só delas | Não muda nada para quem usa, e troca o filtro por tipo das telas por duas consultas |

## O `minVersion` ao lado do `version`

Cada migração grava também o `minVersion`, o campo
[dos apps antigos](02-operacao/01-migracoes-de-dados.md#a-versão-do-banco).

- **Custo:** um campo a mais no `settings/app` e a linha do `pnpm migrate` que o grava. O app não o
  lê.
- **Saída:** apagar o campo. Sem ele, um app antigo abre como antes, então ele só sai quando nenhum
  celular da família tiver instalado um app anterior às migrações, conferido em cada um.
- **O que muda para quem usa:** nada.
- **Quando:** sem data, depois de conferidos os celulares.
