# Conta Avulsa

O membro registra, depois de pagar, uma conta da família que não é uma
[conta recorrente](02-contas-recorrentes.md), com o comprovante. A conta entra no mês da data dela e
fica no nome de quem a registrou.

Quem a altera e exclui está em
[Detalhes do Lançamento](07-detalhes-do-lancamento.md#alterar-e-excluir), e como outros membros
contribuem com parte dela, em [Contribuição](08-contribuicao.md).

## O que se registra

| Campo | Regra |
| --- | --- |
| Nome | O que foi a conta. Obrigatório, até 60 caracteres |
| Valor | Obrigatório. Vem do comprovante, quando o app [lê o valor nele](05-comprovantes.md#o-valor-lido-do-comprovante) |
| Data | Vem com a de hoje e pode ser trocada. Vai de 1º de outubro de 2026 até hoje, porque a conta já está paga |
| Tag | Opcional ([Tags](../02-suporte/02-tags.md)) |
| Comprovante | Obrigatório ([Comprovantes](05-comprovantes.md)) |

## Critérios de aceite

### Registrar

Abre-se pelo botão Nova conta avulsa de [Pagamentos](06-pagamentos.md) ou pela opção "Conta avulsa"
do [compartilhamento do Android](05-comprovantes.md#receber-de-outro-app), que já traz o
comprovante.

- [ ] Sem comprovante, a conta avulsa não é salva.
- [ ] Ela fica no nome do membro logado, sem opção de escolher outro.

### A data

A data define [o mês em que a conta entra](01-inicio.md#em-que-mês-conta). Nenhuma tela mostra os meses
antes de outubro de 2026, o primeiro do app: ali, a conta ficaria sem como ser aberta, alterada ou
excluída.

| Situação | O que acontece |
|---|---|
| Data antes de outubro de 2026 | O calendário não a oferece, e ela é recusada com o aviso "A data não pode ser antes de outubro de 2026." |
| A conta tem [contribuições](08-contribuicao.md) | A data só muda dentro do mesmo mês: a contribuição guarda o mês do lançamento e não muda junto |
