# Migrações de Dados

**Como os dados do Firestore mudam de formato de uma versão do app para a seguinte.** Cada mudança é
uma migração: um arquivo em `firebase/migrations/`, testado no emulador como as regras, que roda uma
vez em produção pelo `pnpm migrate`. O porquê e o que ficou de fora estão no
[ADR-0010](../08-adrs/ADR-0010-migracoes-de-dados.md).

## A versão do banco

- O documento `settings/app` guarda no campo `version` a versão do app que os dados exigem, como
  `"0.5.0"`. O app abaixo dela mostra só a tela de atualização
  ([Versão mínima](../../03-funcionalidades/02-suporte/01-acesso.md#versão-mínima)).
- Só as migrações gravam o `version`. Mudá-lo à mão, pelo console, faz a migração seguinte recusar o
  banco. Quem lê e quem grava o documento está no
  [Modelo de Dados](../01-sistema/02-dados.md#versão-mínima).
- Cada versão do app tem no máximo uma migração, com o nome da versão: `0.5.0.mjs`. Uma versão que
  não muda nenhum dado não tem migração, e o `version` fica onde estava. Uma versão que precisa
  travar os apps antigos sem mudar dado ganha uma migração sem escritas.
- O campo antigo, o `minVersion`, é o que os apps anteriores às migrações leem. Toda migração o grava
  com o mesmo valor do `version`, e assim a primeira já os trava ([Débito Técnico](../03-debito-tecnico.md#o-minversion-ao-lado-do-version)).

## O init

- Não tem versão: é o `init.mjs`, que roda só num banco sem `version`, à mão e uma vez por banco, pelo
  `pnpm migrate:init`, fora do `pnpm migrate`.
- Grava `version: "0.0.0"`, que não trava nenhum app, e não mexe em mais nada: os dados como estão,
  no [Modelo de Dados](../01-sistema/02-dados.md), são o ponto de partida.

## Como as migrações rodam

O `pnpm migrate` lê a versão no `package.json` da raiz e roda, em ordem, cada migração depois da
versão do banco até a do pacote. O diagrama a seguir mostra os passos dele.

```mermaid
flowchart TD
  accTitle: O que o pnpm migrate faz, da conferência à gravação
  confere("As versões permitem migrar?") -->|"não"| recusa["Recusa, sem gravar"]
  confere -->|"sim"| pendente("Há migração pendente?")
  pendente -->|"não"| fim["Termina, sem backup"]
  pendente -->|"sim"| backup["Faz o backup"]
  backup --> anterior("O banco está na versão da migração anterior?")
  anterior -->|"não"| recusa
  anterior -->|"sim"| mostra["Mostra as escritas dela"]
  mostra --> pergunta("Confirma?")
  pergunta -->|"não"| para["Para, sem gravar"]
  pergunta -->|"sim"| grava["Grava numa transação"]
  grava -->|"se há outra"| anterior
```

Ele recusa, antes do backup, quando:

- o `package.json` de `apps/mobile`, de onde o APK tira a versão que a trava compara, está em outra versão;
- o banco não tem `version`, e aí ele manda rodar o [`init`](#o-init);
- o `version` do banco não é uma versão de três números, ou está acima da do pacote.

Já depois do backup, ele confere o banco a cada migração, e recusa se ele não está exatamente na versão
da migração anterior, ou em `"0.0.0"` se a migração é a primeira depois do `init`.

O que vale em toda migração:

- **Uma transação por migração.** A migração lê a versão e os dados e grava as mudanças, o `version`
  e o `minVersion` num commit. Se algo falha, nada dela muda. O Firestore aceita até 10 MiB por commit
  e 270 s por transação; a migração que passar disso é dividida quando acontecer.
- **A migração devolve as escritas.** Ela lê os dados e diz o que gravar; quem grava, depois da
  confirmação, é o `pnpm migrate`.
- **Pela API REST**, com a conta do `firebase login`, como o `pnpm backup`: sem chave de conta de
  serviço.
- **Com backup antes, sempre.** O `pnpm migrate` e o `pnpm migrate:init` rodam o `pnpm backup`
  antes de gravar e param se ele falhar. Sem migração pendente, não há backup.
- **Sem volta.** Uma migração errada se corrige com uma migração nova, na versão seguinte. Restaurar o
  backup é à mão, a partir do arquivo dele.

## A publicação de uma versão com migração

As regras vão antes da migração: o app antigo que ficou aberto só confere a versão quando o Início
aparece, e só as regras o barram. O diagrama a seguir mostra a ordem.

```mermaid
sequenceDiagram
  accTitle: Ordem da publicação de uma versão com migração
  actor dev as Quem publica
  participant db as Firestore
  participant phones as Celulares
  dev->>phones: 1. envia o APK novo
  dev->>db: 2. publica as regras novas
  phones->>db: app antigo ainda aberto grava
  db->>phones: as regras recusam
  dev->>db: 3. pnpm migrate
  Note over db: backup, migrações e version novo
  Note over phones: 4. a família instala o APK
```

Na primeira vez, rode o `pnpm migrate:init` antes do `pnpm migrate`.

## Os testes

Cada migração tem o teste ao lado (`0.5.0.test.mjs`), no `node --test` e contra o emulador do
Firestore, como as [regras](../09-padroes/02-dados/02-regras-de-seguranca.md#como-se-testa): o teste grava o banco da versão anterior, roda a
migração e confere o banco depois. `pnpm test:migrations` roda todos.
