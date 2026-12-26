# ADR-0012 — A notificação sai do celular

Aceita · 2026-11-22

## Decisão

O celular de quem registra o lançamento avisa os outros pelo serviço de push do Expo, sem servidor.
A regra de hoje está em [Notificações](../../03-funcionalidades/02-suporte/04-notificacoes.md).

## Por quê

Um servidor seria uma peça a mais fora do app, e a Cloud Function pede o plano Blaze, pago conforme
o uso.

## O que custa

- Se o envio falha, sem internet por exemplo, os outros não são avisados.
- O nome de quem registrou, a conta e o valor passam pelos servidores do Expo e do Google.
- O texto aparece completo na tela de bloqueio, e só um
  [ajuste do Android](../../03-funcionalidades/02-suporte/04-notificacoes.md#os-ajustes-do-android) o
  esconde.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Cloud Function | Pede o plano Blaze |
| Agendador no GitHub Actions | Outra peça fora do app |
| Interruptor de notificações no app | Pede guardar a opção, sincronizar o token e tratar a permissão negada; o Android já tem o ajuste |
| Versão própria na tela de bloqueio | O `expo-notifications` não a passa: pediria um módulo nativo |
