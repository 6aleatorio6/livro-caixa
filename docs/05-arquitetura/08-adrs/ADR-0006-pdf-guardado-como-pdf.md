# ADR-0006 — O PDF é guardado como PDF e abre no app

Aceita · 2026-10-29

## Decisão

O PDF é guardado como está, com qualquer número de páginas, e a `react-native-pdf` o mostra dentro
do app. A regra de hoje está em
[Comprovantes](../../03-funcionalidades/01-principal/05-comprovantes.md#formatos-e-tamanho).

## Por quê

Antes, o PDF de uma página virava imagem e o de várias era recusado. A imagem saía maior que o PDF
do banco: o de um Pix, com menos de 1 KB, virava 56 KB.

## O que custa

- A `react-native-pdf` embute o PDFium, com cerca de 5 MB no APK.
- Ela pede o `react-native-blob-util`, que grava num arquivo o PDF lido do Firestore.
- O PDF acima de 900 KB é recusado, porque não é comprimido.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| PDF como imagem, com a `@dariyd/react-native-pdf-page-image` | A imagem sai maior que o PDF |
| Juntar as páginas numa imagem comprida | Esbarra no limite de bitmap do Android, uns 100 MB |
| `react-native-better-pdf` (1.1.0) | O código gerado pelo `nitrogen` 0.37.1 não compila no Kotlin 2.4, que o React Native Firebase 27 pede |
| `react-native-pdf-thumbnail`, `expo-pdf-to-image`, `react-native-pdf-to-image` | 1 pixel por ponto: uma folha A4 fica ilegível no zoom |
| `@kishannareshpal/expo-pdf` | Embute o PDFium, como a escolhida, e ainda está na versão 0.x |
| `react-native-pdf-renderer` | Sem versão nova desde agosto de 2025 |
