# ADR-0017 — O banco é mostrado em diagramas interativos

Substituída por [ADR-0018](ADR-0018-o-banco-em-arvore-e-desenho-gerado.md) · 2026-12-26

## Decisão

A página [Modelo de Dados](../01-sistema/02-dados.md), que continua sendo a fonte do modelo, mostra os
campos em três diagramas DBML escritos nela mesma. Cada formato de documento é uma caixa, e cada tipo
de `entries` tem a sua. Substitui o [ADR-0016](ADR-0016-o-banco-mostrado-por-documentos.md).

## Por quê

Era difícil tirar informação dos documentos de exemplo: para saber os campos e as ligações, era preciso
ler a página inteira. No diagrama, passar o mouse num campo mostra o que ele quer dizer e destaca as
ligações.

## O que custa

- Voltam quatro pacotes ao portal: o plugin, o desenhista, o `@dbml/core` e o `@xyflow/react`.
- O que o campo quer dizer só aparece com o mouse nele.
- Nada avisa quando um campo muda no código e o diagrama não.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Os documentos de exemplo | Os campos e as ligações ficavam espalhados pela página |
| O diagrama ER do Mermaid | Não aproxima, não destaca as ligações nem abre em tela cheia |
| Um diagrama só, com tudo | Não cabe na coluna, e o texto fica pequeno demais |
| O DBML num arquivo separado, como antes | O modelo ficaria em dois lugares, o arquivo e a página |
