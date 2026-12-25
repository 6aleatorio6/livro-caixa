# Atualize o app (`/update-required`)

Tela: [UpdateRequiredPage.tsx](../../../apps/mobile/src/features/appVersion/pages/UpdateRequiredPage/UpdateRequiredPage.tsx).
Doc: [Versão mínima](../../../docs/03-funcionalidades/02-suporte/01-acesso.md#versão-mínima).

## Chegar

- Cenário `setMinimumAppVersion` com `VERSION: "99.0.0"`, depois `stopApp` e `launchApp`. Com o app
  aberto, basta voltar ao Início por outra aba: a versão é conferida na abertura e no foco do Início.

## Cenários de dados

- O `reset` (todo `startAs`) apaga a versão mínima e desfaz o bloqueio nos dados.
