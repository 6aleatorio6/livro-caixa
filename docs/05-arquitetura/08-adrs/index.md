# ADRs

Um ADR (*Architecture Decision Record*) responde "por que isto é assim?". Só entra decisão já
tomada. [O que ganha um](../09-padroes/04-repositorio/05-documentacao.md#o-que-ganha-adr).

| ADR | Decisão | Status |
|---|---|---|
| [0001](ADR-0001-so-android-por-apk.md) | Só Android, instalado por APK | Aceita |
| [0002](ADR-0002-tema-no-unistyles.md) | O tema no Unistyles | Aceita |
| [0003](ADR-0003-componentes-proprios-e-lucide.md) | Componentes próprios e ícones do Lucide | Aceita |
| [0004](ADR-0004-mock-conferido-por-contrato.md) | O mock de página vem do contrato | Aceita |
| [0005](ADR-0005-comprovante-no-firestore.md) | Comprovantes no Firestore | Aceita |
| [0006](ADR-0006-pdf-guardado-como-pdf.md) | O PDF guardado como PDF | Aceita |
| [0007](ADR-0007-valor-lido-no-celular.md) | O valor lido no celular | Aceita |
| [0008](ADR-0008-bloqueio-biometrico-em-modal.md) | O bloqueio por biometria num `Modal` | Aceita |
| [0009](ADR-0009-oxlint-confere-a-estrutura.md) | O Oxlint confere a estrutura do app | Aceita |
| [0010](ADR-0010-migracoes-de-dados.md) | Os dados mudam por migrações | Aceita |
| [0011](ADR-0011-mes-atrasado-em-colecao-propria.md) | O mês atrasado em coleção própria | Aceita |
| [0012](ADR-0012-notificacao-sai-do-celular.md) | A notificação sai do celular | Aceita |
| [0013](ADR-0013-jornada-explora.md) | A jornada explora o app | Aceita |
| [0014](ADR-0014-detalhes-em-rota-modal.md) | A folha de detalhes numa rota modal | Aceita |
| [0015](ADR-0015-um-dono-para-cada-fato.md) | Um dono para cada fato | Aceita |
| [0016](ADR-0016-o-banco-mostrado-por-documentos.md) | O banco mostrado por documentos de exemplo | Substituída por ADR-0017 |
| [0017](ADR-0017-o-banco-em-diagramas-interativos.md) | O banco em diagramas interativos | Substituída por ADR-0018 |
| [0018](ADR-0018-o-banco-em-arvore-e-desenho-gerado.md) | O banco numa árvore e em desenhos gerados | Aceita |

## Como usar

- **Um ADR por decisão.** A decisão publicada não é reescrita; erro ou texto confuso se corrige no
  lugar.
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
