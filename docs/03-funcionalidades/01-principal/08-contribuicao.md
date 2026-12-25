# Contribuição

O membro que pagou só uma parte de uma conta da família, ou mandou a sua parte para quem pagou,
registra uma contribuição. Ex.: Bruno manda R$ 500 por Pix para Ana, que paga o Aluguel de R$ 2.000:
ela registra o pagamento, e ele, a contribuição.

O diagrama a seguir mostra o que o mesmo formulário de pagamento registra, conforme o valor, o
interruptor **Paguei só uma parte** e, na contribuição, o que o mês já recebeu.

```mermaid
flowchart TD
  accTitle: Pagar ou contribuir num mês a pagar
  valor("Abaixo de 30% do previsto?")
  valor -->|"sim"| contribuicao["Contribuição"]
  valor -->|"não"| parte("Paguei só uma parte?")
  parte -->|"sim"| contribuicao
  parte -->|"não"| pagamento["Pagamento: mês pago"]
  contribuicao --> soma("Soma alcança o previsto?")
  soma -->|"sim"| pago["Mês pago pelas contribuições"]
  soma -->|"não"| falta["Mês a pagar pelo que falta"]
```

## Critérios de aceite

### A contribuição

É o terceiro tipo de lançamento, ao lado do [pagamento](03-pagamento-de-conta-recorrente.md) e da
[conta avulsa](04-conta-avulsa.md). O que ela mostra está em
[Detalhes de uma contribuição](07-detalhes-do-lancamento.md#detalhes-de-uma-contribuição), e quem a
altera e exclui, em [Alterar e excluir](07-detalhes-do-lancamento.md#alterar-e-excluir).

- [ ] Um membro contribui num pagamento ou numa conta avulsa que outro membro registrou. Ex.: Ana
      registrou a Internet de novembro, R$ 120, e Bruno contribui com R$ 40.
- [ ] Um membro contribui num mês de [conta recorrente](02-contas-recorrentes.md) ainda a pagar,
      antes de alguém pagá-lo. A conta avulsa não tem esse caso: ela já nasce paga.
- [ ] A contribuição vale nos mesmos meses do pagamento: um mês passado ainda a pagar, o atual e o
      próximo. Ex.: em outubro, Bruno contribui com R$ 500 no Aluguel de novembro, que fica a pagar
      pelos R$ 1.500 que faltam.
- [ ] Ela é sempre de quem está logado.
- [ ] Sem [comprovante](05-comprovantes.md), o print do Pix para quem pagou ou para a conta, a
      contribuição não é salva.
- [ ] Uma pessoa pode ter várias na mesma conta, cada uma com o seu comprovante.
- [ ] Ela não tem nome, data nem tag próprios: conta no mês e na tag do lançamento que a recebe. Ex.:
      a contribuição na Internet de novembro conta em novembro, mesmo feita em dezembro.

| Situação | O que acontece |
|---|---|
| Quem registrou o lançamento | Não contribui nele |

### Pagar ou contribuir

A escolha depende do que a pessoa pagou, e é o interruptor do
[pagamento](03-pagamento-de-conta-recorrente.md) que a registra.

- [ ] Quem pagou a conta registra o pagamento com o valor inteiro dela, que inclui as contribuições.
      Ex.: Ana registra R$ 2.000 no Aluguel, e Bruno, a contribuição de R$ 500.
- [ ] Quem pagou só o que faltava contribui. Ex.: Bruno pagou R$ 500 do Aluguel direto ao locador, e
      Ana, os R$ 1.500 restantes: ela contribui com R$ 1.500, e o Aluguel fica pago.
- [ ] Com Paguei só uma parte ligado, o registro vira uma contribuição.
- [ ] Abaixo de 30% do valor previsto do mês, o interruptor vem ligado e desabilitado: o registro só
      pode ser uma contribuição. Ex.: R$ 500 no Aluguel de R$ 2.000 é 25%.
- [ ] A partir de 30%, quem decide é a pessoa. Ex.: a Água prevista em R$ 98 que veio R$ 40 continua
      podendo ser um pagamento.
- [ ] Ligar Paguei só uma parte em Alterar pagamento transforma o pagamento numa contribuição, com o
      mesmo valor e comprovante.
- [ ] Desligar o interruptor em Alterar contribuição transforma a contribuição no pagamento do mês.

| Situação | O que acontece |
|---|---|
| Contribuição de um mês sem pagamento registrado, com o valor abaixo da soma das outras contribuições ou de 30% do previsto | Não vira pagamento |
| Contribuição num lançamento já pago | Alterar não mostra o interruptor: a troca não teria para onde ir |
| Excluir um lançamento com contribuições | Não é excluído enquanto elas existirem: cada contribuinte exclui a sua antes |

### Até quanto se contribui

O previsto do mês é só uma estimativa, e por isso o mês a pagar aceita passar dele. Já o valor pago é
o teto do lançamento registrado.

- [ ] No lançamento já registrado, a contribuição maior do que falta é recusada: as contribuições somam
      no máximo o valor pago, e quem pagou pode ficar com R$ 0.
- [ ] No mês a pagar, a contribuição pode passar do valor previsto. Ex.: na Luz prevista em R$ 200 que
      veio R$ 230, Ana contribui com R$ 100 e Bruno com R$ 130, e a Luz fica paga, em R$ 230.

| Situação | O que acontece |
|---|---|
| Valor pago abaixo da soma das contribuições, ao registrar ou alterar | É recusado |

### O mês com contribuições

- [ ] Desde a primeira contribuição, o mês guarda o valor previsto e os dados da conta naquele momento
      e não segue mais a conta. Ex.: o Aluguel sobe para R$ 2.200, e novembro, com R$ 500 de Bruno,
      continua com R$ 1.500 a pagar.
- [ ] Abaixo do valor previsto do mês, ele continua a pagar, pelo que falta. Ex.: R$ 500 pagos no nome
      de Bruno, R$ 1.500 a pagar.
- [ ] Quando as contribuições alcançam ou passam do previsto do mês, a conta aparece
      [paga](01-inicio.md#telas), mas sem o comprovante da conta inteira: cada contribuição tem o seu.
- [ ] Quem tem o comprovante da conta inteira o anexa pelos
      [detalhes](07-detalhes-do-lancamento.md#contribuições) dela, e a conta fica no nome dele. Ex.:
      Bruno e Carla mandam R$ 1.000 cada para Ana, que paga os R$ 2.000 ao locador, registra o
      pagamento e aparece com R$ 0.
- [ ] Mudar ou excluir uma contribuição refaz a conta do mês, que volta a ficar a pagar se a soma fica
      abaixo do previsto.

| Situação | O que acontece |
|---|---|
| Conta já paga pelas contribuições | Não recebe outra contribuição: não falta nada |
| Cada um pagou a sua parte direto a quem cobra | A conta fica sem o comprovante da conta inteira |
| Excluída a última contribuição de um mês sem pagamento registrado | O mês volta a seguir a conta |
| Excluída a conta recorrente | O mês com contribuições fica, com a soma delas. Ex.: os R$ 500 de Bruno seguem contando em novembro, e os R$ 1.500 que faltavam deixam de aparecer |

### Quanto cada membro pagou

Na conta já paga, a contribuição só troca o dono de uma parte do valor. No Aluguel de R$ 2.000, pago
por Ana:

| Quem contribuiu | Ana aparece com | Bruno aparece com |
|---|---|---|
| Bruno, R$ 500 | R$ 1.500 | R$ 500 |
| Ana e Bruno, R$ 500 cada, antes do pagamento | R$ 1.500 | R$ 500 |

- [ ] Na separação por membro, quem registrou o lançamento aparece com o valor pago menos as
      contribuições, e cada contribuinte com o que contribuiu. Ex.: quem pagou a Internet de R$ 120
      com R$ 40 de Bruno e R$ 20 de Carla aparece com R$ 60.
- [ ] Quem contribuiu e depois pagou a conta soma as duas partes.
- [ ] A contribuição feita depois do pagamento tira da parte de quem pagou na hora, e excluí-la
      devolve.
- [ ] Na conta já paga, a contribuição não muda o total do mês nem a separação por tag.
- [ ] No mês a pagar, ela conta como pago, no mês e na tag da conta, e o que falta diminui.

| Situação | O que acontece |
|---|---|
| Mês com contribuições e sem pagamento registrado | Não é de ninguém: cada contribuinte aparece com a sua parte, e ninguém com o resto |

### Onde se contribui

- [ ] No mês a pagar, pelo interruptor do pagamento, que se abre pelo
      [Início](01-inicio.md#a-lista-do-mês) ou pelo
      [compartilhamento do Android](05-comprovantes.md#compartilhar-pelo-android).
- [ ] No lançamento já registrado, pelo Contribuir dos
      [detalhes](07-detalhes-do-lancamento.md#contribuições) ou pelas contas já pagas por outros do
      compartilhamento.
- [ ] O Contribuir é o mesmo formulário do pagamento, sem o interruptor, com o lançamento de quem pagou
      no topo.

### Limites conferidos pelo app

As regras do banco conferem o formato e a autoria da contribuição, como nos outros lançamentos. Os
limites desta página, quem confere é o app.

| Situação | O que acontece |
|---|---|
| Duas contribuições ao mesmo tempo | Podem passar do valor pago, e quem pagou fica com a parte negativa até alguém corrigir. Numa família, isso é raro |
