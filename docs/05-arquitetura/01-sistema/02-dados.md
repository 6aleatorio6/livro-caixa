# Modelo de Dados

O banco é o Firestore. Esta página mostra o que cada documento guarda, quem mexe nele e que tela o lê.
Quem muda uma dessas coisas no código muda a página no mesmo *commit*.

## O mapa

| Coleção | O que guarda | Id do documento |
|---|---|---|
| [`recurringBills`](#contas-e-lançamentos) | As contas que se repetem todo mês | Gerado |
| [`entries`](#contas-e-lançamentos) | O dinheiro: pagamentos, contas avulsas e contribuições | `2026-10_{conta}` no pagamento do mês; gerado nos outros |
| [`overdueMonths`](#mês-atrasado) | Os meses atrasados que foram pagos depois ou pulados | `2026-10_{conta}` |
| [`files`](#comprovante) | O nome, o tipo e o tamanho de cada comprovante | Gerado |
| [`fileContents`](#comprovante) | Os bytes do comprovante | O mesmo de `files` |
| [`allowedEmails`](#pessoa-e-celular) | Quem pode entrar no app | O e-mail, em minúsculas |
| [`pushTokens`](#pessoa-e-celular) | Os celulares que recebem notificações | O token do Expo |
| [`settings/tags`](#tags) | Todas as tags, num documento só | `tags` |
| [`settings/app`](#versão-mínima) | A versão mínima do app | `app` |

## Convenções

Como cada tipo dos diagramas abaixo é gravado:

| O quê | Como é gravado | Exemplo |
|---|---|---|
| Dinheiro | Centavos, em número inteiro, para a soma fechar | R$ 210,00 é `21000` |
| Dia | Texto, para o fuso do celular não trocar a data | `"2026-10-12"` |
| Mês | Texto | `"2026-10"` |
| Hora | `Timestamp`, com a hora do servidor | `createdAt` |
| Pessoa | O `uid` do login, nunca o nome | `"uid-bruno"` |
| Tag | A chave dela em `settings/tags` | `"casa"` |
| Campo sem valor | Não é gravado, nem como `null` | |

## Os documentos

Cada caixa é um documento, com o nome e o tipo de cada campo. `NN` é o campo obrigatório, e a chave, o id. Nas linhas,
`1` e `*` dizem se é um ou são vários.

Passe o mouse num campo para ver o que ele quer dizer e destacar as ligações. Dá para arrastar as caixas, aproximar com
Ctrl e a roda do mouse e abrir em tela cheia.

### Contas e lançamentos

Todo o dinheiro fica em `entries`, e uma consulta pelo `month` traz o mês inteiro. O `kind` diz o que cada lançamento é.

```dbml height=760
Table recurringBills [headercolor: #4A8FD0, note: 'As contas que se repetem todo mês'] {
  id gerado [pk]
  name texto [not null]
  expectedAmountCents centavos [not null, note: 'O valor previsto']
  dayOfMonth "número" [not null, note: 'O dia do vencimento']
  startsOn dia [not null, note: 'A conta existe nos vencimentos a partir daqui']
  tagId tag [note: 'Opcional']
}

Table "entries: pagamento do mês" [headercolor: #3F9A63] {
  id "mês_conta" [pk, note: 'Como 2026-10_{conta}: cada mês tem um pagamento só']
  kind recurringPayment [not null]
  month "mês" [not null]
  recurringBillId id [not null]
  amountCents centavos [note: 'O valor pago. Falta no pagamento sem dono']
  paidBy pessoa [note: 'Quem registrou. Falta no pagamento sem dono']
  receiptFileId id [note: 'O comprovante. Falta no pagamento sem dono']
  createdAt hora [not null]
  name texto [not null, note: 'Cópia da conta']
  expectedAmountCents centavos [not null, note: 'Cópia da conta']
  dueDay "número" [not null, note: 'O dia em que venceu neste mês']
  tagId tag [note: 'Cópia da conta. Opcional']
}

Table "entries: conta avulsa" [headercolor: #3F9A63] {
  id gerado [pk]
  kind oneOffBill [not null]
  month "mês" [not null, note: 'Sempre o mês da data']
  date dia [not null]
  name texto [not null]
  amountCents centavos [not null]
  paidBy pessoa [not null, note: 'Quem registrou']
  receiptFileId id [not null, note: 'O comprovante']
  createdAt hora [not null]
  tagId tag [note: 'Opcional']
}

Table "entries: contribuição" [headercolor: #3F9A63] {
  id gerado [pk]
  kind contribution [not null]
  month "mês" [not null, note: 'O mesmo do lançamento que a recebe']
  entryId id [not null, note: 'O lançamento que a recebe: o pagamento do mês ou a conta avulsa']
  amountCents centavos [not null]
  paidBy pessoa [not null, note: 'Quem registrou']
  receiptFileId id [not null, note: 'O comprovante']
  createdAt hora [not null]
}

Ref: recurringBills.id < "entries: pagamento do mês".recurringBillId
Ref: "entries: pagamento do mês".id < "entries: contribuição".entryId
Ref: "entries: conta avulsa".id < "entries: contribuição".entryId
```

- **O id do pagamento tem o mês e a conta,** e por isso cada mês tem um pagamento só.
- **As cópias guardam o que valia na hora.** Mudar ou excluir a conta não muda o que já foi pago.
- **A contribuição não tem nome nem tag:** vêm do lançamento que a recebe.

#### Pagamento sem dono

É o pagamento do mês sem `paidBy`, `amountCents` nem `receiptFileId`, para as contribuições terem a que apontar antes de
alguém pagar.

- **Nasce** com a primeira contribuição e **sai** com a última.
- **Está pago** quando a soma das contribuições alcança o `expectedAmountCents`.
- **Quem paga o mês** preenche os três campos no mesmo documento, e o `createdAt` passa a ser a hora do pagamento.
- **O custo desse formato** está no [Débito Técnico](../03-debito-tecnico.md#o-pagamento-sem-dono-fica-entre-os-lançamentos).

### Mês atrasado

Pagar depois usa dois documentos: o dinheiro, em `entries`, e o estado do mês, em `overdueMonths`. Pular usa só o segundo.

```dbml height=700
Table recurringBills [headercolor: #4A8FD0] {
  id gerado [pk]
}

Table overdueMonths [headercolor: #D0703A, note: 'Os meses atrasados que foram pagos depois ou pulados'] {
  id "mês_conta" [pk, note: 'O id que o pagamento do mês teria']
  status "paidLater | skipped" [not null, note: 'Pago depois ou pulado']
  month "mês" [not null, note: 'O mês da conta']
  recurringBillId id [not null]
  entryId id [note: 'O pagamento atrasado. Falta no mês pulado']
  createdBy pessoa [not null]
  createdAt hora [not null]
  name texto [not null, note: 'Cópia da conta']
  tagId tag [note: 'Cópia da conta. Opcional']
}

Table "entries: pagamento atrasado" [headercolor: #3F9A63] {
  id gerado [pk]
  kind overduePayment [not null]
  month "mês" [not null, note: 'O mês em que foi pago, e onde ele conta']
  billMonth "mês" [not null, note: 'O mês da conta']
  recurringBillId id [not null]
  amountCents centavos [not null, note: 'O valor pago']
  paidBy pessoa [not null, note: 'Quem registrou']
  receiptFileId id [not null, note: 'O comprovante']
  createdAt hora [not null]
  name texto [not null, note: 'Cópia da conta']
  expectedAmountCents centavos [not null, note: 'Cópia da conta']
  dueDay "número" [not null, note: 'O dia em que venceu no mês da conta']
  tagId tag [note: 'Cópia da conta. Opcional']
}

Ref: recurringBills.id < overdueMonths.recurringBillId
Ref: recurringBills.id < "entries: pagamento atrasado".recurringBillId
Ref: overdueMonths.entryId - "entries: pagamento atrasado".id
```

- **O id de `overdueMonths` é o que o pagamento do mês teria.** Assim, um mês está pago, pago depois ou pulado, nunca dois.
- **Fica fora de `entries` porque não é dinheiro** ([ADR-0011](../08-adrs/ADR-0011-mes-atrasado-em-colecao-propria.md)).
- **O mês atrasado que já tem contribuições** é pago no próprio [pagamento sem dono](#pagamento-sem-dono), sem
  `overdueMonths`.

### Comprovante, pessoas e tags

Em volta de um lançamento ficam o arquivo, quem o registrou e a tag.

```dbml height=560
Table "entries: qualquer um" [headercolor: #3F9A63] {
  receiptFileId id
  paidBy pessoa
  tagId tag
}

Table files [headercolor: #8F74C8, note: 'O registro de cada comprovante'] {
  id gerado [pk]
  name texto [not null, note: 'O nome do arquivo escolhido']
  type "image | pdf" [not null]
  contentType texto [not null, note: 'Como image/jpeg']
  sizeBytes "número" [not null]
  uploadedBy pessoa [not null]
}

Table fileContents [headercolor: #8F74C8, note: 'Os bytes do comprovante'] {
  id "o de files" [pk]
  content bytes [not null]
}

Table allowedEmails [headercolor: #7C8791, note: 'Quem pode entrar no app'] {
  id "e-mail" [pk, note: 'Em minúsculas']
  name texto [note: 'Falta até a primeira entrada']
  uid pessoa [note: 'Falta até a primeira entrada']
  isAdmin booleano [not null, note: 'Só muda pelo console do Firebase']
  hasEntries booleano [not null, note: 'Já registrou algum lançamento']
}

Table pushTokens [headercolor: #7C8791, note: 'Os celulares que recebem notificações'] {
  id "token do Expo" [pk]
  uid pessoa [not null, note: 'Quem está logado nesse celular']
}

Table "settings/tags: cada item" [headercolor: #7C8791] {
  chave tag [pk, note: 'A chave do item em items, que vai no tagId']
  name texto [not null]
  nameKey texto [not null, note: 'O nome sem maiúsculas nem acentos']
  color texto [not null, note: 'Uma das oito cores do código']
}

Ref: "entries: qualquer um".receiptFileId - files.id
Ref: "entries: qualquer um".paidBy > allowedEmails.uid
Ref: "entries: qualquer um".tagId > "settings/tags: cada item".chave
Ref: files.id - fileContents.id
Ref: allowedEmails.uid < pushTokens.uid
```

As contas e os meses atrasados também levam uma tag, e `overdueMonths`, a pessoa.

#### Comprovante

- **São dois documentos** para os detalhes mostrarem o nome sem baixar o arquivo. Os bytes só são lidos quando o
  comprovante abre.
- **Cada comprovante é de um lançamento só.** Trocar cria um par novo e apaga o antigo.
- **Ninguém confere se os bytes são do tipo registrado:** o app confia no que o Android informa.

Os tipos e o tamanho aceitos estão em
[Formatos e tamanho](../../03-funcionalidades/01-principal/05-comprovantes.md#formatos-e-tamanho), e o porquê de
o arquivo ficar no Firestore, no [ADR-0005](../08-adrs/ADR-0005-comprovante-no-firestore.md).

#### Pessoa e celular

- **`name` e `uid`** faltam até a primeira entrada da pessoa.
- **`isAdmin`** só muda pelo console do Firebase.
- **`hasEntries`** vira `true` no primeiro lançamento e não volta, nem se a pessoa excluir todos. Com ele, o e-mail não
  sai mais da lista.
- **O celular troca de dono** quando outra pessoa entra nele: o documento passa a ter o `uid` dela. Quem sai da lista de
  e-mails deixa o documento, e
  [quem envia o ignora](../../03-funcionalidades/02-suporte/04-notificacoes.md#lançamento-registrado).

#### Tags

- **Todas ficam no campo `items` de um documento só.** A chave de cada item é o que vai no `tagId`.
- **`nameKey`** é o nome sem maiúsculas nem acentos, para não repetir.
- **`color`** é uma [das oito cores do código](../../03-funcionalidades/02-suporte/02-tags.md#cores).

### Versão mínima

O documento `settings/app` tem dois textos com o mesmo valor, como `"0.5.0"`: o `version`, abaixo do qual o app só mostra a
tela de atualização, e o `minVersion`, para os apps antigos.

Qualquer um lê este documento, mesmo sem entrar, e só as
[migrações](../02-operacao/01-migracoes-de-dados.md#a-versão-do-banco) o gravam. Se ele falta ou o valor não é uma versão, o app [abre normalmente](../../03-funcionalidades/02-suporte/01-acesso.md#versão-mínima).

## O que não está no banco

O app calcula estes a cada vez, então não há onde procurá-los:

- **Os meses de uma conta:** saem do dia do vencimento e da data de início dela
  ([Os meses da conta](../../03-funcionalidades/01-principal/02-contas-recorrentes.md#os-meses-da-conta)).
- **A conta atrasada:** é o mês que já passou e não está pago em `entries` nem aparece em `overdueMonths`.
- **Os totais:** o do mês, o que falta pagar e as somas por tag e por membro.
- **O nome de quem pagou:** vem de `allowedEmails`, pelo `uid`. Quem troca de nome aparece com o novo também
  nos lançamentos antigos.

## O que é gravado junto

Cada linha é uma gravação só: ou vai tudo, ou não vai nada.

| Ao… | O app grava |
|---|---|
| Registrar um lançamento | O lançamento, `files`, `fileContents` e o `hasEntries` de quem registrou |
| Contribuir num mês sem pagamento | O mesmo, mais o pagamento sem dono |
| Pagar um mês atrasado sem contribuições | O mesmo, mais o `overdueMonths` com `paidLater` |
| Trocar o comprovante | O lançamento e o par novo de `files` e `fileContents`; apaga o par antigo |
| Trocar um pagamento por contribuição, ou o contrário | Os dois lançamentos; o comprovante passa de um para o outro ou é trocado |
| Excluir um lançamento | Apaga o lançamento e o comprovante |
| Excluir a última contribuição de um mês sem dono | O mesmo, e apaga o pagamento sem dono |
| Excluir um pagamento atrasado | O mesmo, e apaga o `overdueMonths`: a conta volta a ficar atrasada |

## Quem pode o quê

Membro é quem está em `allowedEmails`, com o e-mail verificado pelo Google.

| Coleção | Lê | Cria | Altera | Exclui |
|---|---|---|---|---|
| `recurringBills` | Membro | Membro | Membro | Membro |
| `entries` | Membro | Membro | Só o autor | Só o autor |
| `entries` sem dono | Membro | Membro | Membro, ao pagar | Membro |
| `overdueMonths` | Membro | Membro | Membro, ao pagar um pulado | O pulado, membro; o pago depois, só com o pagamento |
| `files` e `fileContents` | Membro, um por vez | Membro | Ninguém | Só quem enviou |
| `allowedEmails` | Membro | Admin | Cada um, a própria entrada | Admin, e só quem não tem lançamentos nem é admin |
| `pushTokens` | Membro | Membro, com o próprio `uid` | Membro, com o próprio `uid` | Só o dono |
| `settings/tags` | Membro | Membro | Membro, uma tag por vez | Ninguém |
| `settings/app` | Qualquer um, mesmo sem entrar | Ninguém | Ninguém | Ninguém |

- **Em `entries`, o autor altera** o valor e o comprovante; na conta avulsa, também o nome, a data e a tag.
- **Em `allowedEmails`, cada um altera** o próprio nome. O app grava também o `uid`, na primeira entrada, e o
  `hasEntries`, no primeiro lançamento.
- **O formato, os limites e o que as regras não conseguem conferir** estão comentados em `apps/admin/rules/firestore.rules`.
  Como elas são escritas e testadas está em [Regras de segurança](../09-padroes/02-dados/02-regras-de-seguranca.md).

## O que cada tela lê

"Mês" são os documentos do mês que a tela mostra. "Pessoas" é `allowedEmails`, e "Atrasados", `overdueMonths`.

| Tela | Contas | Lançamentos | Atrasados | Tags | Pessoas | Comprovante |
|---|---|---|---|---|---|---|
| Início | Todas | Mês e atrasadas | Mês e atrasadas | Todas | Todas | |
| Compartilhar pelo Android | Todas | Mês e atrasadas | Mês e atrasadas | Todas | Todas | |
| Pagar conta | Todas | Mês | Mês, se já passou | Todas | Todas | |
| Pagamentos | | Mês | | Todas | Todas | |
| Detalhes e alterar | | O lançamento e o mês | | Todas | Todas | `files` |
| Contribuir | | O lançamento e o mês | | Todas | Todas | |
| Comprovante em tela cheia | | Só o dele | | | Todas | `files` e os bytes |
| Nova conta avulsa | | | | Todas | A própria | |
| Contas recorrentes: lista e alterar | Todas | | | Todas | | |
| Tags: lista e alterar | Todas | Avulsas | | Todas | | |
| Nova tag, nova conta recorrente | | | | Todas | | |
| Configurações | Todas | | | Todas | A própria; todas, se admin | |
| Trocar nome | | | | | A própria | |
| E-mails permitidos | | | | | Todas | |

- **As atrasadas** são procuradas só no mês atual, nos meses de outubro de 2026 até o anterior.
- **Compartilhar em "Mês que vem"** lê também o próximo mês.
- **Com o app aberto, em qualquer tela,** ele acompanha a própria entrada em `allowedEmails` e, para os lembretes,
  `recurringBills` e os `entries` do mês atual e do seguinte.
- **Ao registrar um lançamento,** lê `pushTokens` e `allowedEmails` uma vez, para avisar os outros.
- **`settings/app`** é lido ao abrir o app e a cada volta ao Início.
- **O resto é em tempo real,** menos os bytes do comprovante, lidos ao abri-lo, e o mês da conta, lido logo antes de
  pagar ou contribuir.
- **Cada consulta filtra por um campo só,** o `month` ou o `kind`, e por isso não há índice declarado.
