# ADRs

Um ADR (*Architecture Decision Record*) responde "por que isto é assim?". Só entra decisão já
tomada. [O que ganha um](../09-padroes/04-repositorio/05-documentacao.md#o-que-ganha-adr).

| ADR | Decisão | Status |
|---|---|---|
| [0005](ADR-0005-comprovante-no-firestore.md) | Comprovantes no Firestore | Aceita |
| [0015](ADR-0015-um-dono-para-cada-fato.md) | Um dono para cada fato | Aceita |

## Como usar

- **Um ADR por decisão**, e o texto publicado não é reescrito.
- **Mudou uma parte:** um adendo no fim, `## Adendo — AAAA-MM-DD: o que mudou`.
- **Trocou a decisão,** ou passou a valer o que ela descartou: um ADR novo, e o antigo vira
  `Substituída por ADR-XXXX`.
- **No topo do ADR alterado,** um aviso linka a mudança.
- **O número não muda** depois de publicado, nem é reaproveitado.
- **Status:** `Aceita`, `Substituída por ADR-XXXX` ou `Descontinuada`.

## Modelo

```markdown
# ADR-XXXX — Título curto e afirmativo

Aceita · AAAA-MM-DD

## Decisão
O que se decidiu, com o link para a página que tem a regra.

## Por quê
O problema e as restrições, com os números.

## O que custa
O que fica pior ou passa a pedir atenção.

## Descartado
| Alternativa | Por que perdeu |
|---|---|
```
