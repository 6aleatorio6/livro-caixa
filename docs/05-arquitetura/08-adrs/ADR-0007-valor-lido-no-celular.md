# ADR-0007 — O valor do comprovante é lido no celular

Aceita · 2026-10-29

## Decisão

O app lê o comprovante no próprio celular, com o ML Kit, num módulo Expo local
(`apps/mobile/modules/receipt-ocr`), com o modelo embutido no APK. A regra de hoje está em
[O valor lido](../../03-funcionalidades/01-principal/05-comprovantes.md#o-valor-lido-do-comprovante).

## Por quê

O comprovante não sai do celular para ser lido, e a leitura funciona desde o primeiro, sem internet.

## O que custa

- O modelo pesa cerca de 4 MB no APK, para cada arquitetura.
- O módulo nativo é nosso para manter.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Gemini, pelo Firebase AI Logic | Lê o PDF direto, mas envia o comprovante ao Google |
| Modelo baixado pelo Google Play Services | Uns 260 KB, mas não lê nada antes de o download terminar |
| `@infinitered/react-native-mlkit-text-recognition` | Só lê imagem: outra biblioteca teria de transformar cada página do PDF em imagem. Pede ainda o `expo-image`, que o app não tem, e uma peça do ML Kit em versão aberta |
| `expo-mlkit-ocr` | Versão 0.x, com pouco uso |
| `expo-text-extractor` | Devolve só o texto, sem a posição de cada linha |
