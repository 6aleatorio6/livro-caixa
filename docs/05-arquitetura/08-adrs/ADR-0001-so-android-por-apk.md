# ADR-0001 — Só Android, instalado por APK

Aceita · 2026-10-24

## Decisão

O app é só para Android e é instalado por APK, direto nos celulares da família, fora da Play Store.
Desde 2026-10-26, o APK é assinado com [uma chave própria](../01-sistema/01-app.md#chave-do-apk).

## Por quê

O app é de uma família só e roda nos celulares dela.

## O que custa

- Cada versão nova é instalada à mão em cada celular.
- Perder a chave de assinatura obriga a desinstalar o app e instalar de novo.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Versão web | [Fora do escopo](../../04-escopo-excluido/02-versao-web.md): o produto é só o app de celular |
| iOS | [Fora do escopo](../../04-escopo-excluido/05-ios.md): todos na família usam Android |
| Play Store | [Fora do escopo](../../04-escopo-excluido/06-publicacao-na-play-store.md): o app é da família |
| Chave de debug do Expo | É igual em todo projeto: qualquer um geraria um APK aceito como atualização |
