# ADR-0003 — Componentes próprios e ícones do Lucide

Aceita · 2026-10-24

## Decisão

- Os componentes são escritos sobre os do React Native, sem biblioteca de componentes. O desenho de
  cada um no arquivo de design é a especificação, com todos os estados.
- Os ícones são só os do Lucide, no design e no app. O ícone do app e as ilustrações ficam de fora
  da regra: são desenhados para a marca.

A escolha de hoje está em [Plataforma e Stack](../01-sistema/01-app.md#peças).

## Por quê

A direção visual do app se afasta do Material 3 padrão em vários componentes, como a alternância e o
botão flutuante.

## O que custa

- A acessibilidade de cada controle (papel, rótulo e estado) fica por conta do código.
- O Lucide só tem ícones de traço: o item ativo da navegação se destaca pela cor e pelo fundo.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| React Native Paper | Segue o Material 3 padrão: seria preciso sobrescrever cada estilo. A versão 6 estava em alpha e refazia o campo de texto e o botão flutuante |
| Expo UI (Jetpack Compose) | A cor da marca vai componente a componente, sem tema global, e o layout segue o Compose |
| Material Symbols | No React Native, o pacote oficial só desenha dentro do Expo UI |
