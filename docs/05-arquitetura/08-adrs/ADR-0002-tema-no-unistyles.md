# ADR-0002 — O tema fica no Unistyles

Aceita · 2026-10-24

## Decisão

O estilo e o tema do app usam o Unistyles 3 ([Plataforma e Stack](../01-sistema/01-app.md)).

## Por quê

O tema (cores do Material 3, tipografia, espaçamento e raios) troca entre claro e escuro conforme o
celular, sem renderizar as telas de novo.

## O que custa

Nos testes, o mock do Unistyles resolve tudo com o primeiro tema registrado: só o claro é conferido.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Restyle | Sem versão desde março de 2025, com uma issue aberta que pergunta se ainda é mantido |
