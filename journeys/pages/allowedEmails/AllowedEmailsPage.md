# E-mails permitidos (`/allowed-emails`)

Tela: [AllowedEmailsPage.tsx](../../../apps/mobile/src/features/allowedEmails/pages/AllowedEmailsPage/AllowedEmailsPage.tsx).
Doc: [Acesso](../../../docs/03-funcionalidades/02-suporte/01-acesso.md).

## Chegar

- Só o `admin`: aba Configurações, "E-mails permitidos".
- Para adicionar: "E-mail do Google" e "Adicionar à família". Para tirar: "Remover <nome ou e-mail>".

## Cenários de dados

- Só o `reset`: Ana e Bruno.
- `seedAllowedEmails`: mais a Clara (sem lançamentos, dá para remover) e a Elisa (ainda não entrou), e
  o Bruno passa a ter lançamentos (não sai).

## Armadilhas

- A Clara não é uma conta de `stack/scenarios/accounts.ts`. Para entrar com ela:
  `signInAs.yaml` com o `LINK`
  `livrocaixa://test-sign-in?email=clara.souza%40exemplo.com&name=Clara%20Souza`.
