# ADR-0008 — O bloqueio por biometria é um `Modal`

Aceita · 2026-11-08

## Decisão

A tela "App bloqueado" é um `Modal` por cima das telas, e não um *guard* do `Stack.Protected`. A
regra de hoje está em [Acesso](../../03-funcionalidades/02-suporte/01-acesso.md#entrar-com-biometria).

## Por quê

Um *guard* desmontaria as telas abertas, e um registro pela metade perderia o rascunho.

## O que custa

As telas continuam montadas por baixo, então o `Modal` tem de escondê-las sozinho:

- ele aparece sem animação, porque o *fade* mostraria os totais do mês enquanto entra;
- ele ignora o Voltar do Android.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| *Guard* do `Stack.Protected` | Desmonta as telas abertas e perde o rascunho |
