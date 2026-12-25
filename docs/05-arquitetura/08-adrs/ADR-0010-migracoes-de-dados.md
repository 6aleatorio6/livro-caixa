# ADR-0010 — Os dados mudam por migrações

Aceita · 2026-11-21

## Decisão

Os dados do Firestore mudam de formato por migrações versionadas pela versão do app. A regra de hoje
está em [Migrações de Dados](../02-operacao/01-migracoes-de-dados.md).

## Por quê

Uma mudança de formato precisa alcançar os dados que já estão em produção, e os apps antigos
precisam parar de gravar.

## O que custa

- Não há volta: o erro se corrige com outra migração, e restaurar o backup é à mão.
- Uma transação aceita até 10 MiB e 270 s: a migração que passar disso terá de ser dividida.

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Número só dos dados, ou a lista de migrações do `fireway` | Separa os dados da trava; o `fireway` não confere a versão exata |
| Manter o nome `minVersion`, ou o app ler os dois campos | Ler os dois deixaria um ramo permanente no app |
| Várias migrações por versão | Pedem outra ordem além da versão |
| `init` com versão, dentro do `pnpm migrate`, apagando ou conferindo os dados | Impede migrar na mesma versão; conferir o formato repetiria as regras |
| Gravar em lotes | Exige retomar a migração do meio |
| `down` em cada migração, ou `pnpm restore` | O `down` dobra o código e recriaria o pagamento sem dono, que é um débito |
