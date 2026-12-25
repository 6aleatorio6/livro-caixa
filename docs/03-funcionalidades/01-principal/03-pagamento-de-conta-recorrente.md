# Pagamento de Conta Recorrente

O membro registra que pagou uma [conta recorrente](02-contas-recorrentes.md) num mês, depois de
pagá-la, com o valor pago e o comprovante. O pagamento fica no nome dele.

O diagrama a seguir vai do comprovante ao pagamento salvo e mostra onde o caminho pode desviar.

```mermaid
flowchart TD
  accTitle: Do comprovante ao pagamento salvo
  abre(["Abre o pagamento"]) --> anexa["Anexa o comprovante"]
  anexa --> serve("O arquivo serve?")
  serve -->|"não"| anexa
  serve -->|"sim"| confere["Confere o valor, o previsto ou o lido"]
  confere --> parte("Paguei só uma parte?")
  parte -->|"sim"| contribuicao[["Contribuição"]]
  parte -->|"não"| registra["Registrar pagamento"]
  registra --> pago("Mês já pago?")
  pago -->|"sim"| recusa["Aviso, e nada é salvo"]
  pago -->|"não"| salvo["Pagamento salvo, e a família recebe a notificação"]
```

Quem chega pelo [compartilhamento do Android](05-comprovantes.md#receber-de-outro-app) já
começa com o comprovante anexado. O que o app aceita está em [Comprovantes](05-comprovantes.md), junto
com [o valor lido](05-comprovantes.md#o-valor-lido-do-comprovante), e a notificação à família, em
[Notificações](../02-suporte/04-notificacoes.md#lançamento-registrado).

## Telas

| Tela | O que mostra |
|---|---|
| Conta atrasada, ao lado do nome | O [selo "Atrasada"](01-inicio.md#telas) |
| Conta atrasada, no aviso | Desde quando e em que mês o pagamento conta: "Atrasada desde 20 de outubro. O pagamento conta em novembro, o mês em que você paga." |
| Conta atrasada, embaixo do botão de registrar | "Pular outubro" |
| Paguei só uma parte | O interruptor fica embaixo do valor; ligado, o botão é Registrar contribuição |
| Num mês com contribuições | O texto de apoio diz que a conta inteira as inclui |

## Critérios de aceite

### O mês que se paga

O próximo mês entra para pagar adiantado a conta que vence no começo dele. Em que mês o pagamento
conta está no [Início](01-inicio.md#em-que-mês-conta).

- [ ] O membro paga a conta num mês que ela ainda tem a pagar, até o próximo.
- [ ] Em outubro, uma conta de novembro pode ser paga, e uma de dezembro é recusada.
- [ ] Cada conta tem no máximo um pagamento por mês: ele fica com o primeiro membro que registrar, e
      um segundo é recusado.

### Registrar

O previsto é só uma estimativa. A página Contribuição diz
[quando o registro vira uma contribuição e que valor registra quem paga um mês que já as tem](08-contribuicao.md#pagar-ou-contribuir),
e [o mínimo desse valor](08-contribuicao.md#os-limites-do-valor).

- [ ] Sem comprovante, o pagamento não é salvo.
- [ ] O valor vem preenchido com o previsto e pode ser corrigido.
- [ ] O pagamento fica no nome do membro logado, sem opção de escolher outro.
- [ ] Depois do pagamento, a conta deixa de aparecer como a pagar naquele mês, no
      [Início](01-inicio.md).

### Atrasada

Chega-se à [atrasada](../../02-negocio/01-glossario.md) pelo [Início](01-inicio.md) do mês atual ou do mês
dela, ou pelo [compartilhamento](05-comprovantes.md#receber-de-outro-app). O mês em que ela conta,
também com contribuições, está no [Início](01-inicio.md#em-que-mês-conta).

- [ ] A tela avisa, antes de registrar, em que mês o pagamento conta. Ex.: a conta de outubro, paga em
      novembro, conta em novembro.

### Pular o mês

Serve para a conta que não foi cobrada. Ex.: a escola não cobrou em janeiro, e em fevereiro alguém
pula janeiro. Onde a conta pulada aparece, e em que mês conta se for paga depois, está no
[Início](01-inicio.md#contas-puladas).

- [ ] Qualquer membro pula uma conta atrasada e sem contribuições, pelo botão Pular no pagamento
      dela.
- [ ] O pulo pede confirmação. Depois dele, a tela fecha, e o aviso "Água de outubro pulada." traz o
      Desfazer.
- [ ] O Desfazer do aviso devolve o mês às contas a pagar. É o único jeito de desfazer o pulo.
- [ ] A conta pulada abre o mesmo pagamento da atrasada, sem o Pular.
- [ ] O Pular também não aparece no mês atual, no próximo, num mês com contribuições nem no pagamento
      aberto por um [arquivo compartilhado](05-comprovantes.md#receber-de-outro-app).

### Alterar e excluir

Quem altera e exclui está em
[Detalhes do Lançamento](07-detalhes-do-lancamento.md#alterar-e-excluir); o que acontece com o
pagamento quando a conta muda ou sai, em [Contas Recorrentes](02-contas-recorrentes.md#alterar-e-excluir).

- [ ] Excluído o pagamento, o mês volta a aparecer como a pagar.
