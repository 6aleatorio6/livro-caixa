# Aguardando permissão (`/no-access`)

Tela: [NoAccessPage.tsx](../../../apps/mobile/src/features/auth/pages/NoAccessPage/NoAccessPage.tsx).
Doc: [Acesso](../../../docs/03-funcionalidades/02-suporte/01-acesso.md).

## Chegar

- `startAs` com `outsider` (Carla).
- Ou, com o `member` dentro do app, o cenário `removeEmail` com o `EMAIL` dele: a tela troca sem
  reabrir.

## Cenários de dados

- `allowEmail` com o `EMAIL` da Carla libera com a tela aberta: o app vai ao Início sozinho (espere
  até 10 s). Ela entra sem nome na lista, e o app grava o da conta Google.
