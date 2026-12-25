# Pagamentos

A aba do meio mostra os lançamentos da família no mês, das pessoas marcadas nos chips: uma, várias
ou todas. Cada membro confere aqui o que pagou, altera ou exclui o que registrou e vê o que os
outros pagaram.

Ela se chama Pagamentos porque tudo na lista é um pagamento: os
[pagamentos de contas recorrentes](03-pagamento-de-conta-recorrente.md), as
[contribuições](08-contribuicao.md) e as [contas avulsas](04-conta-avulsa.md), que não têm valor
previsto e só são registradas já pagas, com o comprovante. O que ainda está a pagar fica no
[Início](01-inicio.md).

## Telas

| Tela | O que mostra |
|---|---|
| Filtro das pessoas | Em cima o modo, "Uma pessoa", "Várias" ou "Todos"; embaixo um chip para "Você" e para cada membro que já entrou no app, pelo primeiro nome |
| Cartão do total | De quem é o total, o valor, o número de lançamentos e quanto isso é do que a família pagou |
| Lista | As linhas agrupadas por tag, cada grupo com o total dele. Cada linha tem o nome da conta, o texto de apoio, o valor e uma marca |
| Marca da linha | O check do pagamento, o recibo da conta avulsa ou as moedas da contribuição. A linha não repete a tag, que está no grupo |
| Botão Nova conta avulsa | Abre o registro de uma [conta avulsa](04-conta-avulsa.md) |

O título do cartão, e o da tela vazia, dependem de quem está marcado:

| Marcado | Título do total | Sem lançamentos |
|---|---|---|
| Só "Você" | "Sua parte em outubro" | "Nenhum pagamento seu em outubro" |
| Só outro membro | "Parte de Bruno em outubro" | "Nenhum pagamento de Bruno em outubro" |
| Várias pessoas | "Partes de Você e Bruno em outubro" (com três, "Você, Ana e Bruno") | "Nenhum pagamento das pessoas escolhidas em outubro" |
| Todas | "A família registrou em outubro" | "Nenhum pagamento em outubro" |

Ex.: "Sua parte em outubro, R$ 800,00, 2 lançamentos, 28% do que a família pagou". Em "Todos": "A
família registrou em outubro, R$ 2.787,35, 5 lançamentos".

O texto de apoio da linha também muda:

| Linha | Uma pessoa marcada | Várias ou "Todos" |
|---|---|---|
| Pagamento | "pago em 11/10" | "pago em 08/10 · Bruno" |
| Pagamento com valor diferente do previsto | "pago em 11/10 · previsto R$ 98,00" | "pago em 11/10 · Bruno · previsto R$ 98,00" |
| Pagamento de conta atrasada | "de outubro · pago em 05/11" | "de outubro · pago em 05/11 · Bruno" |
| Conta avulsa | "12/10 · avulsa" | "12/10 · avulsa · Bruno" |
| Só uma parte da conta | "pago em 11/10 · sua parte" (de outro membro, "parte de" e o nome) | "pago em 11/10 · parte de Ana" |
| Contribuição | "contribuição em 12/10 · para Ana", quem pagou a conta | "contribuição em 12/10 · Bruno", quem contribuiu |

## Critérios de aceite

### As pessoas marcadas

- [ ] A aba abre em "Uma pessoa", com só o chip "Você" marcado, nos lançamentos do membro logado.
- [ ] Em "Uma pessoa", tocar no chip de outra pessoa troca a escolhida.
- [ ] Em "Várias", tocar num chip marca ou desmarca a pessoa, e a lista mostra as partes de todas as
      marcadas.
- [ ] O último chip marcado não desmarca, para a lista nunca ficar sem ninguém.
- [ ] "Todos" marca todos os chips; desmarcar um passa para "Várias", com os outros marcados, e
      marcar todos em "Várias" volta para "Todos".
- [ ] Em "Todos", quem entra na família com a tela aberta entra na lista, e a tela continua em
      "Todos".
- [ ] Ao trocar para "Uma pessoa", fica a primeira marcada na ordem dos chips, que começa em "Você".
- [ ] Ao trocar de "Todos" para "Várias", começa só com "Você".

| Situação | O que acontece |
|---|---|
| O e-mail foi adicionado à lista e a pessoa ainda não entrou no app | Não tem chip: não tem lançamento |
| Quem só tem contribuições | Também ganha chip |
| Uma pessoa marcada sai da lista de e-mails | O chip dela some; sem ninguém marcado, vale o "Você" |

### As linhas

Cada pessoa marcada tem a sua linha na conta. Ex.: a Luz de R$ 187,35, paga por Ana com R$ 40,00 de
Bruno.

| Marcado | Linhas da Luz |
|---|---|
| Ana | R$ 147,35, a parte de Ana |
| Bruno | R$ 40,00, como contribuição |
| Os dois, ou "Todos" | As duas, que somam R$ 187,35 |

- [ ] A conta paga com contribuições tem, em todo filtro, uma linha por pessoa marcada: a de quem
      pagou, com o valor pago menos as contribuições, e uma por contribuição.
- [ ] Cada lançamento entra no mês em que [conta no Início](01-inicio.md#em-que-mês-conta).
- [ ] A lista é agrupada por tag, com as tags em ordem alfabética, o total das linhas de cada grupo
      e o grupo Sem tag por último.
- [ ] Dentro do grupo, as contas vão da mais recente para a mais antiga.
- [ ] A contribuição fica logo abaixo do pagamento que a recebe, não pela data. Com várias na mesma
      conta, a mais antiga vem primeiro.
- [ ] Para o leitor de tela, o rótulo da linha traz o nome da conta, o texto de apoio e o valor
      ("Luz, contribuição em 08/11 · Bruno, R$ 40,00"), e assim distingue as duas linhas da mesma
      conta.

| Situação | O que acontece |
|---|---|
| As contribuições cobrem a conta toda | A parte de quem pagou continua, com "R$ 0,00": é por essa linha que ele altera ou exclui o pagamento. Ela não muda nenhuma soma |
| Quem pagou a conta não está marcado | A contribuição de quem está marcado fica no lugar da conta |
| [Mês com contribuições](08-contribuicao.md#o-mês-com-contribuições) e sem pagamento registrado | Só as contribuições entram na lista, cada uma na linha de quem contribuiu |
| Sem linhas das pessoas marcadas no mês | A tela mostra o título da tabela acima. Com "Você" ou "Todos", diz também o que fazer para algo aparecer |

### O total

- [ ] O total do cartão é a soma das linhas, e cada linha conta como um lançamento.
- [ ] O total de cada pessoa é [quanto ela pagou](08-contribuicao.md#quanto-cada-membro-pagou), o mesmo
      número da separação por membro no [Início](01-inicio.md).
- [ ] A porcentagem do que a família pagou aparece fora de "Todos".

### Trocar de mês

- [ ] Os meses que dá para ver são os mesmos do [Início](01-inicio.md#trocar-de-mês).
- [ ] Trocar de mês mantém as pessoas escolhidas.

### Abrir e registrar

- [ ] Tocar na linha de quem pagou, ou na da conta avulsa, abre os
      [detalhes](07-detalhes-do-lancamento.md) do lançamento.
- [ ] Tocar na linha da contribuição abre os
      [detalhes dela](07-detalhes-do-lancamento.md#detalhes-de-uma-contribuição). Só se chega a eles por
      essa linha.
- [ ] O botão Nova conta avulsa fica nesta aba, e não no Início.
