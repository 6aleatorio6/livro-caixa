# ADR-0005 — Comprovantes no Firestore

Aceita · 2026-10-25

> ⚠️ **Alterada em 2026-10-29:** o PDF é guardado como está ([adendo](#adendo-pdf)).

## Decisão

Os comprovantes ficam no próprio Firestore, sem o Cloud Storage, com até 900 KB cada. A imagem
maior é comprimida no celular até caber. A regra de hoje está em
[Comprovantes](../../03-funcionalidades/01-principal/05-comprovantes.md#formatos-e-tamanho).

## Por quê

Desde 3 de fevereiro de 2026, o Cloud Storage só funciona no plano Blaze, pago conforme o uso, e
ativá-lo pedia um pagamento antecipado. O Firestore funciona no plano gratuito.

## O que custa

- Um documento do Firestore tem no máximo 1 MiB: o que não cabe em 900 KB é recusado.
- O plano gratuito guarda 1 GiB: uns mil comprovantes no pior caso, ou três mil com 300 KB.
- Quando apertar, será preciso apagar os antigos ou passar ao Blaze, com o Cloud Storage.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Cloud Storage no plano Blaze | Pede conta de faturamento e pagamento antecipado |
| Cloudinary | Sem servidor, qualquer um que abra o APK poderia enviar arquivos; ler em privado e apagar pedem uma chave secreta |

## Adendo — 2026-10-29: o PDF é guardado como está {#adendo-pdf}

No dia 25, o PDF de uma página virava imagem e o de várias era recusado. A imagem saía maior que o
PDF do banco: o de um Pix, com menos de 1 KB, virava 56 KB. Agora o PDF de até 900 KB é guardado
sem conversão, com qualquer número de páginas.
