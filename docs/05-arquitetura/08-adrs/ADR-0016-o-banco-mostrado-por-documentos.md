# ADR-0016 — O banco é mostrado por documentos de exemplo

Aceita · 2026-12-25

> ⚠️ **Alterada em 2026-12-26:** desenhos no lugar dos documentos de exemplo ([adendo](#adendo-desenhos)).

## Decisão

O banco é mostrado pelo mapa das coleções, um documento de exemplo por formato e o que cada tela lê.
A página [Modelo de Dados](../01-sistema/02-dados.md) é a fonte do modelo, e o arquivo DBML sai.

## Por quê

O DBML mostrava duas tabelas que não existem, `tags` e `appSettings`, que são documentos de
`settings`. E juntava numa tabela só os formatos de `entries`: 8 dos 15 campos só valem em alguns
tipos.

Outros projetos com Firestore mostram o banco assim: a *wiki* do `google/ground-platform` usa a
árvore de caminhos e um documento de exemplo por coleção; o `Shifter-Swent/shifter`, árvore,
convenções e tabela de campos.

## O que custa

- Sai o diagrama do dbdiagram.io.
- Nada avisa quando um campo muda no código e o exemplo da página não.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| O mapa e os exemplos, com o DBML junto | O modelo teria duas versões para manter iguais |
| Manter só o DBML, o mais simples | O detalhe continuaria nas notas do arquivo, e as tabelas que não existem, no desenho |

## Adendo — 2026-12-26: desenhos no lugar dos exemplos {#adendo-desenhos}

Cada formato é uma caixa num diagrama do Mermaid, com os campos e as ligações, e não mais um
documento de exemplo: os exemplos eram difíceis de consultar. Cada tipo de `entries` tem a sua caixa,
o que o DBML não fazia. Perde-se ver um documento com valores reais.
