# ADR-0014 — A folha de detalhes é uma rota modal

Aceita · 2026-10-25

## Decisão

A folha de baixo com os
[detalhes do lançamento](../../03-funcionalidades/01-principal/07-detalhes-do-lancamento.md) é uma
rota do expo-router, em modal transparente.

A escolha de hoje está em [Plataforma e Stack](../01-sistema/01-app.md#peças).

## Por quê

O "Ver" (o comprovante em tela cheia) e o "Alterar" empilham por cima da folha e voltam para ela. As
listas que a abrem só navegam.

## O que custa

A folha é escrita no próprio app, sem os gestos de uma biblioteca: fecha com um toque fora dela ou com
o Voltar do Android, mas não ao arrastar a alça que mostra.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Um componente dentro de cada lista | O comprovante e a alteração não empilhariam por cima para voltar à folha |
| `@gorhom/bottom-sheet` | Seria uma dependência nova para uma folha que os componentes do React Native já montam |
| `formSheet` do `react-native-screens` | Existe no Android, mas ninguém o experimentou no app: não se sabe se serviria |
