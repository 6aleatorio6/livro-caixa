# Detalhes do Lançamento

Ao tocar num lançamento (pagamento, conta avulsa ou [contribuição](08-contribuicao.md)) do
[Início](01-inicio.md) ou de [Pagamentos](06-pagamentos.md), qualquer membro vê tudo sobre ele, com o
comprovante. Só quem registrou altera ou exclui.

## Telas

Os detalhes abrem numa folha que sobe de baixo, por cima da lista.

| Tela | O que mostra |
|---|---|
| Todo pagamento ou conta avulsa | O nome e o tipo da conta, o valor pago, quem registrou, o dia do registro (na conta avulsa, a data dela), a [tag](../02-suporte/02-tags.md), se tiver, e o [comprovante](05-comprovantes.md#ver-o-comprovante), com o Ver |
| Pagamento | O mês, o valor previsto da conta e o dia de vencimento |
| Conta avulsa | A data dela |
| Contribuição | A conta, o valor, a conta que a recebe ("na conta Luz de R$ 187,35, paga por Ana"), quem contribuiu, quando e os comprovantes |

## Critérios de aceite

### Alterar e excluir

O que acontece com o mês de um pagamento excluído está em
[Pagamento](03-pagamento-de-conta-recorrente.md#alterar-e-excluir).

- [ ] Quem registrou vê Alterar e Excluir nos detalhes do próprio lançamento, também no da
      contribuição.
- [ ] Qualquer membro abre também os detalhes de um lançamento de outro. Eles não têm Alterar nem Excluir,
      e dizem quem pode.
- [ ] Excluir pede confirmação antes de apagar o lançamento.
- [ ] Se o lançamento tem [contribuições](08-contribuicao.md#pagar-ou-contribuir), o Excluir fica
      desabilitado, e a folha diz por quê.

### Contribuições

- [ ] Com contribuições, uma barra embaixo do valor pago o divide em duas partes: a de quem pagou (o
      valor pago menos as contribuições) e a soma das contribuições. As pontas da barra trazem o nome e o
      valor de cada parte ("Ana R$ 80,00" e "Contribuições R$ 40,00").
- [ ] A folha lista as contribuições, com o total no título, cada uma com quem contribuiu, quando e o
      valor ("Bruno · 12/10 · R$ 40,00"), e o comprovante de cada uma abre pelo Ver.
- [ ] Só quem não registrou o lançamento tem o Contribuir, que abre a
      [contribuição](08-contribuicao.md#onde-se-contribui).

| Situação | O que acontece |
|---|---|
| A soma das contribuições chega ao valor pago | O Contribuir fica desabilitado, e embaixo do título das contribuições a folha diz por quê |
| A conta foi paga só pelas contribuições, sem o comprovante da conta inteira | A folha não tem a barra, o Alterar nem o Excluir. Ela tem o "Anexar o comprovante da conta", que abre o pagamento do mês com a soma das contribuições como valor |

### Detalhes de uma contribuição

É a mesma folha, aberta pela linha da contribuição em [Pagamentos](06-pagamentos.md#abrir-e-registrar).

- [ ] Ela mostra o "Comprovante da contribuição" e o da conta, que se chama "Comprovante do pagamento"
      ou, na conta avulsa, "Comprovante da conta avulsa", cada um com o seu Ver.
- [ ] A folha não tem a barra da divisão nem a lista de contribuições.
- [ ] Se ninguém registrou o pagamento da conta, só o comprovante da contribuição aparece.
