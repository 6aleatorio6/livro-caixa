# Contas Recorrentes

As contas que a família paga todo mês, cadastradas uma vez por qualquer membro. Cada mês em que a
conta vale aparece como a pagar até alguém [pagá-la](03-pagamento-de-conta-recorrente.md), as
[contribuições](08-contribuicao.md) alcançarem o valor previsto ou alguém pular o mês.

## O que se cadastra

| Campo | Regra |
| --- | --- |
| Nome | Obrigatório, até 60 caracteres |
| Valor previsto | Obrigatório. Quem paga confirma ou corrige o valor no pagamento |
| Dia do mês | De 1 a 31 |
| Vale a partir de | Data, obrigatória; já vem no primeiro dia do mês atual |
| Tag | Opcional ([Tags](../02-suporte/02-tags.md)) |

## Critérios de aceite

### Cadastrar

- [ ] Qualquer membro, não só o admin, cadastra, altera e exclui uma conta recorrente, pela aba
      [Configurações](../02-suporte/03-configuracoes.md).
- [ ] A conta é da família, não de um membro, e qualquer membro a paga.
- [ ] A conta vale até ser excluída: não há data de fim.
- [ ] A recorrência é só mensal, por enquanto
      ([Recorrências além da mensal](../../04-escopo-excluido/04-recorrencias-alem-da-mensal.md)).

### Os meses da conta

Os meses não são cadastrados um a um: cada um sai do cadastro. O mês atrasado está no
[Início](01-inicio.md#contas-atrasadas); pagar e pular, em
[Pagamento](03-pagamento-de-conta-recorrente.md). Exemplos do vencimento:

| Conta | Quando vence |
|---|---|
| Dia 31 | Dia 30 em abril; último dia de fevereiro |
| Dia 10, vale a partir de 15/10 | Outubro não aparece; a primeira é a de 10/11 |
| Dia 20, vale a partir de 15/10 | Já em 20/10 |

- [ ] Uma conta aparece como a pagar em cada mês a partir da data em que vale, até o mês ser pago ou
      pulado.
- [ ] O mês cujo vencimento cai antes dessa data não aparece.
- [ ] Uma conta do dia 31 vence no último dia de um mês mais curto.

### Alterar e excluir

O que acontece com o mês que já tem contribuições está em
[Contribuição](08-contribuicao.md#o-mês-com-contribuições).

- [ ] Alterar a conta muda todos os meses, passados ou futuros, que não têm pagamento nem
      contribuição. Ex.: alterado o valor previsto, eles mostram o novo, e os meses pagos mantêm o
      valor do pagamento.
- [ ] Excluir a conta pede confirmação.
- [ ] Excluída a conta, os meses sem pagamento nem contribuição deixam de aparecer como a pagar.
- [ ] Os pagamentos já registrados continuam, com a referência à conta.
