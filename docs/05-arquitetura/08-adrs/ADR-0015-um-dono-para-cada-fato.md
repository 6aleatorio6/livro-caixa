# ADR-0015 — Um dono para cada fato

Aceita · 2026-12-25

## Decisão

Cada fato da documentação é escrito num lugar só
([Documentação](../09-padroes/04-repositorio/05-documentacao.md)). Para isso:

1. A Arquitetura agrupa as pastas: sistema, operação, débito técnico, ADRs e padrões.
2. O ADR é curto e começa pela decisão.
3. A regra de código vai para uma página em português; a *skill* fica com o gatilho, o link e o que
   só a IA faz.
4. A página de funcionalidade ganha resumo e diagrama no topo, sem perder regra: o critério de
   aceite é o dono dela.

## Por quê

A regra de código escrita na *skill*, em inglês, ficava fora do portal. A página da stack juntava
decisões e descartes em 199 linhas. A documentação precisa ser lida por quem não estava na conversa,
sem ficar maçante.

## O que custa

- A *skill* deixa de se bastar: a IA abre a página antes de escrever o código.
- Mudar uma pasta de lugar obriga a corrigir os links para ela.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Não mover pastas, só acrescentar as novas | Dez itens no primeiro nível, entre página, guia e registro |
| ADR longo, com o contexto antes | A decisão só aparece depois do contexto |
| Criar ADRs só na próxima decisão | A página da stack continuaria com as decisões e os descartes |
| Levar para `docs/` só as regras do repositório, ou não mexer nas *skills* | A regra do app continuaria fora do portal |
| Só pôr resumo e diagrama no topo da funcionalidade | A página continuaria longa |
| Redesenhar as funcionalidades em outro momento | Ficariam fora do padrão novo |
