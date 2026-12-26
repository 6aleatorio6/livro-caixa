# ADR-0004 — O mock de página vem do contrato

Aceita · 2026-10-24

## Decisão

O teste de página só mocka a leitura e os serviços com cenários que o teste de contrato roda contra
os emuladores do Firebase. A regra de hoje está em
[O teste de contrato](../09-padroes/03-testes/03-contrato.md#os-cenários).

## Por quê

O teste de página roda em segundos, sem o Firebase, e mesmo assim não inventa o que o Firebase
responde.

## O que custa

- Um caso novo vira cenário e passa no contrato antes de o teste de página usá-lo.
- O contrato troca o pacote nativo pelo SDK JavaScript: a camada nativa fica sem teste.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Mock com valores escritos no teste | Pode inventar o que o Firebase nunca responde |
| Contrato com o modo web do React Native Firebase | Usa o SDK lite, sem leitura em tempo real |
