# ADR-0011 — O mês atrasado tem coleção própria

Aceita · 2026-11-20

## Decisão

O mês atrasado que a família resolve, pagando depois ou pulando, é registrado na coleção
`overdueMonths`, fora de `entries`. A regra de hoje está em
[Pagamento de Conta Recorrente](../../03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md#atrasada)
e no [Modelo de Dados](../01-sistema/02-dados.md).

## Por quê

`entries` guarda o dinheiro que se movimenta. O estado de um mês pulado, ou pago em outro mês, não é
dinheiro.

## O que custa

- As regras cruzam as duas coleções, para um mês não ficar pago e pulado.
- O Início lê as duas para achar as contas atrasadas.
- O mês com contribuições ficou fora dela: continua em `entries` como um pagamento ainda sem quem
  pagou nem valor, registrado no [Débito Técnico](../03-debito-tecnico.md).

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Guardar o estado do mês em `entries` | `entries` deixaria de ser só dinheiro |
| Contar no mês em que é pago também o mês com contribuições | As contribuições mudariam de mês junto |
| O nome `billMonths` para a coleção | Não dizia o que ela guarda |
