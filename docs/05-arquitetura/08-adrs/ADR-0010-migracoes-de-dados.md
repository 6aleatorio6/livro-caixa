# ADR-0010 — Os dados mudam por migrações

Aceita · 2026-11-21

## Decisão

Cada mudança no formato dos dados do Firestore é uma migração: um arquivo com o nome da versão do app
que passa a exigi-la, como `0.5.0.ts`, que roda uma vez em produção. O banco guarda essa versão, e o
app mais antigo que ela só mostra a tela de atualização. A regra de hoje está em
[Migrações de Dados](../02-operacao/01-migracoes-de-dados.md).

## Por quê

Uma mudança de formato precisa alcançar os dados que já estão em produção, e os apps antigos precisam
parar de gravar. Com a versão do app no banco, um número só resolve os dois.

## O que custa

- Não há volta: uma migração errada se corrige com outra, na versão seguinte.
- Cada migração roda numa transação só, e a que passar do limite terá de ser dividida
  ([como elas rodam](../02-operacao/01-migracoes-de-dados.md#como-as-migrações-rodam)).

## Descartado

| Alternativa | Por que perdeu |
|---|---|
| Numerar os dados à parte da versão do app | Seriam dois números: o dos dados e o que barra os apps antigos |
| Guardar a lista das migrações já feitas, como a ferramenta `fireway` | Ela roda as que faltam sem conferir em que versão exata o banco está |
| Várias migrações na mesma versão | Precisariam de outra ordem, além da versão |
| Gravar em lotes, em vez de numa transação | Uma falha no meio exigiria retomar a migração dali |
| Escrever em cada migração o caminho de volta (`down`) | Dobra o código e poderia recriar um débito já resolvido, como o [pagamento sem dono](../03-debito-tecnico.md#o-pagamento-sem-dono-fica-entre-os-lançamentos) |
| O app novo ler também o `minVersion`, o campo dos apps antigos | Deixaria no app, para sempre, um caminho só para ele |
| Marcar o banco, na primeira vez, com a versão do app, e não com `0.0.0` | Impediria uma migração nessa mesma versão |
| Conferir o formato dos dados nessa primeira vez | Repetiria as regras de segurança |
