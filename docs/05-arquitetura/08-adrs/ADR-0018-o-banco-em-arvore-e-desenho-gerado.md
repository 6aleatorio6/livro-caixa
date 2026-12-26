# ADR-0018 — O banco é mostrado numa árvore de pastas e em desenhos gerados

Aceita · 2026-12-26

## Decisão

A página [Modelo de Dados](../01-sistema/02-dados.md) abre com as coleções numa árvore de pastas. Os campos e as ligações
ficam em dois desenhos, gerados no build dos arquivos `.dbml` de `01-sistema/modelos/`. Substitui o
[ADR-0017](ADR-0017-o-banco-em-diagramas-interativos.md).

## Por quê

No diagrama interativo, cada tipo de `entries` parecia uma tabela à parte. Agrupados numa caixa, o desenhista punha
`overdueMonths` por cima dela, como se fosse da coleção, e passava linhas por trás das tabelas.

A árvore mostra `entries` como uma pasta só, e a documentação do Firebase mostra os dados do mesmo jeito. Nos desenhos, o
Graphviz posiciona as caixas, e só os quatro tipos ficam na de `entries`.

## O que custa

- O portal passa a ter um plugin e um componente próprios, `erd` e `DbDiagram`.
- O modelo fica em dois lugares: os campos no `.dbml`, e as regras na página.
- Nada avisa quando um campo muda no código e o desenho não.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Só a árvore, o mais simples | Não mostra os campos, os obrigatórios nem todas as ligações |
| A caixa de `entries` no diagrama interativo | `overdueMonths` caía por cima dela |
| Um desenho só, com tudo | As ligações de comprovante, pessoa e tag se embolam no meio |
