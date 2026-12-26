# ADR-0010 — Os dados mudam por migrações

Aceita · 2026-11-21

## Decisão

Os dados do Firestore mudam de formato por migrações versionadas pela versão do app. A regra de hoje
está em [Migrações de Dados](../02-operacao/01-migracoes-de-dados.md).

## Por quê

Uma mudança de formato precisa alcançar os dados que já estão em produção, e os apps antigos
precisam parar de gravar.

## O que custa

Não há volta, e a migração que passar do limite de uma transação terá de ser dividida
([como elas rodam](../02-operacao/01-migracoes-de-dados.md#como-as-migrações-rodam)).

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Um número de versão só dos dados | Separa os dados da trava, a versão mínima que fecha os apps antigos |
| A lista de migrações já aplicadas, como a do `fireway`, uma ferramenta pronta | Roda as pendentes sem conferir a versão exata do banco |
| O app ler o `minVersion` e o `version` | Deixaria um ramo permanente no app |
| Várias migrações por versão | Pedem outra ordem além da versão |
| O `init` com a versão do app que sai com ele | Impede migrar nessa mesma versão |
| O `init` conferir o formato dos dados | Repetiria as regras de segurança |
| Gravar em lotes | Exige retomar a migração do meio |
| `down` em cada migração | Dobra o código e recriaria o [pagamento sem dono](../03-debito-tecnico.md#o-pagamento-sem-dono-fica-entre-os-lançamentos), que é um débito |

Perderam também, sem motivo registrado: manter o nome `minVersion`, rodar o `init` dentro do
`pnpm migrate`, apagar os dados nele e um `pnpm restore`.
