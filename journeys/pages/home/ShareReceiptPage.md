# Qual conta você pagou? (`/share-receipt`)

Tela: [ShareReceiptPage.tsx](../../../apps/mobile/src/features/home/pages/ShareReceiptPage/ShareReceiptPage.tsx).
Doc: [Comprovantes](../../../docs/03-funcionalidades/01-principal/05-comprovantes.md).

## Chegar

- Só com um arquivo compartilhado: aberta sem ele, a rota volta ao Início.
- Com a sessão aberta e o Início já na tela, o cenário `shareReceipt` com o `FILE` de
  `journeys/stack/scenarios/fixtures/`. Com `COLD: "true"`, o app fecha antes e abre já com o arquivo.

```yaml
- runScript:
    file: ../../../steps/request.js # num rascunho; em deviceChecks/, ../../steps/request.js
    env:
      SCENARIO: shareReceipt
      FILE: pix-internet-outubro.pdf
```

## Cenários de dados

- `seedShareReceipt`: os dados do `seedHome`, com Internet e Água a pagar.
- Arquivos: `pix-internet-outubro.pdf` (o OCR lê R$ 125,50), `comprovante-duas-paginas.pdf`
  (R$ 87,40 só na segunda página) e `pix-agua-outubro.pdf`.
