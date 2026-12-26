# Configurações (`/settings`)

Tela: [SettingsPage.tsx](../../../apps/mobile/src/features/settings/pages/SettingsPage/SettingsPage.tsx).
Doc: [Configurações](../../../docs/03-funcionalidades/02-suporte/03-configuracoes.md).

## Chegar

- Aba Configurações. O lápis "Alterar nome" abre "Seu nome"; para trocar o texto, `tapOn: Nome` e
  `eraseText: 50`.

## Cenários de dados

- `admin` vê "Só para o admin" e "E-mails permitidos"; `member` não.
- `removeAdmin` com o `EMAIL` da Ana tira a marca com a tela aberta: a seção some na hora.
