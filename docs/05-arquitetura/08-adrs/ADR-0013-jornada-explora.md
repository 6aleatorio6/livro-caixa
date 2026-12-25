# ADR-0013 — A jornada explora o app

Aceita · 2026-12-25

## Decisão

A jornada serve para explorar o app no emulador, e o que ela aprende vira nota da tela. Só fica
guardado o fluxo que confere o que só o aparelho prova. A regra de hoje está em
[Jornadas de Teste](../09-padroes/03-testes/04-jornadas.md).

## Por quê

De 2026-11-08 a 2026-12-25, 43 execuções dos fluxos guardados deram 6 falhas, nenhuma por um bug do
app: 5 porque o fluxo esperava os textos do Android em inglês num aparelho em português (então lidas
como limites do redroid) e 1 por um seed desatualizado. Já os fluxos descartáveis tiveram 199
chamadas: o que se usa é a exploração.

## O que custa

O que um fluxo apagado percorria no aparelho só é visto de novo numa exploração.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Apagar os 22 fluxos | Perderia a única verificação do OCR, do compartilhamento, dos seletores nativos e do `normalize` no Hermes |
| Manter os 22 | Cada um custa rodada e manutenção, e 13 só repetiam testes mais baratos |
| Uma seção na *skill*, no lugar das notas | Toda sessão a carregaria, mesmo sem abrir a tela |
| SSH para rodar o Maestro no PC | O container já alcança o adb do PC, e o SSH só somava o risco de rodar processos nele |
| O MCP do Maestro | Morria a cada rodada e trazia a tela inteira para a conversa |
