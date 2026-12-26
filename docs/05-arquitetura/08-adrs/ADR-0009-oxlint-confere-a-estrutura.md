# ADR-0009 — O Oxlint confere a estrutura do app

Aceita · 2026-11-20

## Decisão

As camadas, os nomes e o lugar dos arquivos são regra do Oxlint, que substitui o ESLint. A regra de
hoje é a própria configuração, `apps/mobile/oxlint.config.mts`, com as regras locais em `scripts/lint/`.

## Por quê

A convenção escrita só em texto depende de alguém lembrar. No lint, o commit a recusa.

## O que custa

- O prefixo de booleano deixou de ser conferido: o Oxlint não passa os tipos ao *plugin*.
- Os *plugins* em JavaScript ainda são alpha, então as versões ficam exatas.
- Rodado fora de `apps/mobile`, o lint das camadas passa calado.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Continuar no ESLint | Levava 36 s no app; o Oxlint, sem a regra do prefixo de booleano, 5 s |
| Deixar o inventário nas *skills* e *rules* | Repetia a configuração e tinha de mudar junto com ela |
