# Início

A primeira tela do app mostra o mês da família, o que já foi pago e o que ainda vai ser pago, para
todo membro que abre o app. É a primeira das três abas, ao lado de [Pagamentos](06-pagamentos.md) e
de [Configurações](../02-suporte/03-configuracoes.md).

Em cada mês, uma [conta recorrente](02-contas-recorrentes.md) está a pagar, atrasada, paga ou pulada
([Glossário](../../02-negocio/01-glossario.md)). O diagrama a seguir mostra o que leva de uma situação a
outra.

```mermaid
stateDiagram-v2
  accTitle: As situações de uma conta recorrente num mês
  state "A pagar no mês dela" as aPagar
  state "Atrasada" as atrasada
  state "Paga" as paga
  state "Pulada" as pulada
  [*] --> aPagar
  aPagar --> paga: pagamento, ou contribuições que alcançam o previsto
  aPagar --> atrasada: o mês passa
  atrasada --> paga: pagamento, ou contribuições que alcançam o previsto
  atrasada --> pulada: Pular
  pulada --> atrasada: Desfazer
  pulada --> paga: pagamento
  paga --> aPagar: pagamento excluído, ou contribuições abaixo do previsto
  paga --> atrasada: o mesmo, num mês que passou
```

O que cada passo exige está em
[Pagamento de Conta Recorrente](03-pagamento-de-conta-recorrente.md) e em
[Contribuição](08-contribuicao.md).

## Telas

| Tela | O que mostra |
|---|---|
| Cabeçalho | "Início", o mês, o selo do mês e os botões Mês anterior e Próximo mês |
| Gráfico do mês | Um anel com o que já foi pago e o que ainda vai ser pago, e o valor que falta no centro |
| Lista do mês | Abaixo do gráfico, os lançamentos e as contas a pagar. Cada linha mostra a tag só como uma bolinha na cor da tag, sem o nome |
| Sem nenhuma conta recorrente cadastrada | O gráfico, vazio se também não houver conta avulsa no mês, e o botão para cadastrar as [contas recorrentes](02-contas-recorrentes.md) |

As linhas da lista mudam com a situação da conta:

| Linha | O que mostra |
|---|---|
| A pagar, com contribuições | O que falta, de quem veio a contribuição e o dia do vencimento: "faltam R$ 58,00 · R$ 40,00 de Bruno · dia 20" |
| Atrasada, no mês atual | O dia em que venceu: "R$ 98,00 · venceu dia 20" |
| Paga, com contribuições | Quanto veio delas |
| Paga só pelas contribuições | A marca de pessoas no lugar do check |
| Atrasada paga depois | Entre as pagas: "paga dia 5 · Ana" |
| Pulada | Na seção "Puladas", entre as contas a pagar e as pagas, sem valor |

A conta atrasada leva um selo ao lado do nome:

| Onde | Selo |
|---|---|
| Contas a pagar do mês atual, conta de um mês anterior | "De outubro", vermelho |
| Lista do mês dela, ao voltar a um mês anterior | "Atrasada", vermelho |
| [Compartilhamento do Android](05-comprovantes.md#receber-de-outro-app) | "De outubro", vermelho |
| [Pagamento](03-pagamento-de-conta-recorrente.md) da conta | "Atrasada", vermelho |
| Entre as pagas, depois de paga em outro mês | "De outubro", cinza |

## Critérios de aceite

### Os números do mês

- [ ] Os números são da família: dois membros diferentes veem os mesmos valores.
- [ ] Um pagamento ou uma [conta avulsa](04-conta-avulsa.md) registrada aparece no que já foi pago
      no mês.
- [ ] Uma conta recorrente sem pagamento nem contribuição no mês aparece no que ainda vai ser pago,
      pelo valor previsto.
- [ ] Uma conta com contribuições abaixo do previsto aparece a pagar pelo que falta, com quem
      contribuiu.
- [ ] O Início mostra a separação do que foi pago: quanto foi em cada [tag](../02-suporte/02-tags.md),
      com a mesma bolinha da lista, e
      [quanto cada membro pagou](08-contribuicao.md#quanto-cada-membro-pagou).
- [ ] Na separação por tag, o que não tem tag, como uma conta avulsa sem tag, aparece na linha Sem
      tag, sempre a última.
- [ ] As linhas da separação somam o que a família pagou no mês.
- [ ] Com R$ 2.677,90 a pagar, o valor fica dentro do anel; um valor maior diminui até caber numa
      linha.

### A lista do mês

- [ ] A lista não tem linhas de contribuição: cada conta aparece uma vez.
- [ ] Tocar num lançamento, ou numa conta paga só pelas contribuições, abre os
      [detalhes](07-detalhes-do-lancamento.md).
- [ ] Tocar numa conta a pagar, atrasada ou não, com ou sem contribuições, abre o
      [pagamento](03-pagamento-de-conta-recorrente.md).

### Em que mês conta

- [ ] O pagamento de uma conta recorrente conta no mês da conta que ele paga, e não no dia em que foi
      feito, no nome de quem pagou. Ex.: Ana paga o Aluguel de novembro em 28 de outubro; outubro não
      muda, e novembro já começa com o Aluguel pago, no nome de Ana.
- [ ] A conta avulsa entra no mês da data dela: com data de 30 de novembro e registrada em 2 de
      dezembro, entra em novembro.
- [ ] O pagamento de uma conta atrasada conta e aparece só no mês em que é pago. Ex.: Ana paga a
      Água de outubro em 5 de novembro; ela aparece nas pagas de novembro, no nome de Ana, e sai de
      outubro.
- [ ] A atrasada com contribuições é a exceção: paga depois, ela conta no mês dela, junto com as
      contribuições, e aparece paga lá.

### Contas atrasadas

- [ ] Uma conta de novembro que não foi paga continua aparecendo como a pagar em novembro. De dezembro em
      diante, aparece também, como atrasada, no começo das contas a pagar do mês atual, sem seção própria.
- [ ] No mês atual, o que falta pagar inclui as atrasadas, no gráfico e no resumo das contas a pagar.

### Contas puladas

- [ ] Uma conta pulada aparece só nas Puladas do mês dela e sai das contas a pagar, do mês dela e do
      atual.
- [ ] Ela não conta em nenhum mês: nem no que foi pago, nem no que falta pagar.
- [ ] Tocar nela abre o pagamento, direto.
- [ ] Paga depois, ela sai do mês dela e aparece só no mês em que foi paga, como a atrasada. Ex.: a
      Água de outubro pulada, paga em novembro, sai de outubro e aparece só nas pagas de novembro.

### Trocar de mês

Só dá para avançar até o próximo mês, porque o que se paga adiantado é a conta do começo dele.

- [ ] O Início abre no mês atual.
- [ ] Dá para trocar para um mês anterior e ver os números dele.
- [ ] Dá para avançar até o próximo mês, que mostra as contas recorrentes a pagar e os pagamentos já
      feitos para ele. Ali, o botão Próximo mês fica desabilitado.
- [ ] Em outubro de 2026, o primeiro mês do app, o Mês anterior fica desabilitado; nos meses depois
      dele, fica habilitado.
- [ ] O mês atual mostra o selo "Este mês", o próximo mostra "Mês que vem", e um mês anterior não
      mostra selo.
