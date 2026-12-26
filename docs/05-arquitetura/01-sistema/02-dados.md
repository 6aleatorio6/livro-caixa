# Modelo de Dados

**O banco é o Firestore, e esta página é a fonte do modelo:** quem muda uma coleção, um campo ou o
que uma tela lê muda a página no mesmo *commit*. Não há servidor nosso: as regras de segurança, em
`apps/admin/rules/firestore.rules`, conferem quem entra, quem é o autor, o pagamento único por mês e a trava
de remoção do e-mail. O porquê deste formato está no
[ADR-0016](../08-adrs/ADR-0016-o-banco-mostrado-por-documentos.md).

## Os caminhos

`{id}` é gerado pelo app, com 20 caracteres. `{month}` é `AAAA-MM`, e `{recurringBillId}`, o id da
conta.

```text
allowedEmails/{e-mail em minúsculas}       quem pode entrar
recurringBills/{id}                        as contas que se repetem todo mês
entries/{month}_{recurringBillId}          o pagamento de uma conta no mês
entries/{id}                               conta avulsa, contribuição e pagamento atrasado
overdueMonths/{month}_{recurringBillId}    o mês atrasado pago depois ou pulado
files/{id}                                 o registro de um comprovante
fileContents/{id}                          os bytes dele, com o mesmo id
pushTokens/{token do Expo}                 o celular de um membro, para as notificações
settings/tags                              todas as tags, num documento só
settings/app                               a versão mínima do app
```

## Convenções

- **Dinheiro em centavos, inteiro**, de 1 a 999999999: só a tela mostra reais. Com decimais, 0,1 + 0,2 dá
  0,30000000000000004.
- **Data sem hora é texto `AAAA-MM-DD`, e mês é texto `AAAA-MM`**, para o fuso do celular não trocar
  o dia.
- **Campo sem valor fica ausente do documento**, e não `null`. O app o entrega às telas como `null`.
- **Pessoa é o `uid` do login.** O nome não é copiado para os lançamentos.
- **Fora `settings/app` e a leitura da própria entrada na lista, tudo exige** estar em
  `allowedEmails`, com o e-mail verificado pelo Google.
- **Nos exemplos**, `Timestamp` aparece como texto ISO e `Bytes` como `"<bytes>"`. Os ids curtos
  (`fridge`, `casa`) e os `uid-<e-mail>` são dos testes.

## Quem aponta para quem

O diagrama a seguir mostra o campo de cada ligação. Onde diz "e id", o id do documento também leva o
da conta. As setas para `allowedEmails` casam com o campo `uid` dele, e não com o id, que é o e-mail.

```mermaid
flowchart TD
  accTitle: Quem aponta para quem no Firestore
  overdue["overdueMonths"] -->|"entryId"| entries["entries"]
  overdue -->|"recurringBillId e id"| bills["recurringBills"]
  entries -->|"recurringBillId e id"| bills
  entries -->|"entryId"| entries
  entries -->|"receiptFileId"| files["files"]
  files -->|"mesmo id"| contents["fileContents"]
  entries -->|"paidBy"| emails["allowedEmails"]
  overdue -->|"createdBy"| emails
  files -->|"uploadedBy"| emails
  tokens["pushTokens"] -->|"uid"| emails
  entries -->|"tagId"| tags["settings/tags"]
  overdue -->|"tagId"| tags
  bills -->|"tagId"| tags
```

## O que cada tela lê

"Lista" é a coleção `allowedEmails` inteira; "própria entrada", o documento de quem está logado.

| Tela | Lê |
|---|---|
| Ao abrir o app | `settings/app`, própria entrada |
| Em qualquer aba | própria entrada, `recurringBills`, `entries` do mês atual e do seguinte (lembretes) |
| Início | `recurringBills`, `entries` e `overdueMonths` do mês, tags, lista; `settings/app` a cada volta |
| Início no mês atual | também `entries` e `overdueMonths` de 2026-10 até o mês anterior (atrasadas) |
| Compartilhamento do Android | `recurringBills`, `entries` e `overdueMonths` do mês atual e os das atrasadas, tags, lista; em Mês que vem, também `entries` e `overdueMonths` do próximo |
| Pagar conta | `recurringBills`, `entries` do mês, `overdueMonths` do mês (se anterior), tags, lista, própria entrada |
| Pagamentos | `entries` do mês, tags, lista |
| Detalhes e alterar | o lançamento, `entries` do mês dele, `files` dos comprovantes, tags, lista |
| Contribuir | o lançamento, `entries` do mês dele, tags, lista, própria entrada |
| Comprovante em tela cheia | o lançamento, `files`, `fileContents`, lista |
| Nova conta avulsa | tags, própria entrada |
| Contas recorrentes: lista e alterar | `recurringBills`, tags |
| Tags: lista e alterar | tags, `recurringBills`, `entries` com `kind` `oneOffBill` |
| Nova tag e nova conta recorrente | tags |
| Configurações | própria entrada, `recurringBills`, tags, lista (só o admin) |
| Trocar nome | própria entrada |
| E-mails permitidos | lista |

Fora da tabela:

- **O que é lido uma vez:** `settings/app` e `fileContents`. O resto é em tempo real.
- **Ao registrar um lançamento,** o celular lê também `pushTokens` e a lista, uma vez, para avisar os
  outros.
- **Ao pagar uma conta ou contribuir com ela,** lê antes, uma vez, o documento do mês dela em `entries`.
- **Cada consulta filtra um campo só** (`month` ou `kind`), e o projeto não declara índice.

## Os formatos

A primeira linha de cada exemplo é o arquivo de onde ele saiu, a partir de `apps/mobile/src/shared/`,
com a constante dele; a segunda, o documento. Os valores das constantes aparecem já resolvidos. Na
coluna da direita, **regra** é a regra de segurança, que recusa a gravação, e **app** é só o código do
app.

### Pessoa da lista

```json
// services/allowedEmail/query/allowedEmailListQueryService.scenarios.ts (BRUNO_ITEM)
// allowedEmails/bruno.souza@exemplo.com
{
  "name": "Bruno Souza", "uid": "uid-bruno.souza@exemplo.com",
  "isAdmin": false, "hasEntries": true
}
```

| Regra | Quem garante |
|---|---|
| Só o admin cria e exclui; nasce só com `isAdmin` e `hasEntries` em `false` | regra |
| `isAdmin` é marcado no console ([O admin](../../03-funcionalidades/02-suporte/01-acesso.md#o-admin-e-a-lista)); o app não grava `true` | regra |
| `name` e `uid` faltam até a primeira entrada, quando o app os grava | app |
| Cada um altera só o próprio `name`, de 1 a 60 caracteres ([O próprio nome](../../03-funcionalidades/02-suporte/01-acesso.md#o-próprio-nome)) | regra |
| `uid` é o do login de quem grava, uma vez só; trocar a conta Google pede um script do Admin SDK | regra |
| `hasEntries` vira `true` no lote do primeiro lançamento e não volta; a regra deixa a própria pessoa marcá-lo antes | regra |
| Com `hasEntries` ou `isAdmin` em `true`, o e-mail não é excluído | regra |
| Todo membro lê a lista inteira, para mostrar o nome atual de quem registrou | regra |

### Conta recorrente

```json
// services/recurringBill/query/recurringBillListQueryService.scenarios.ts (ELECTRICITY)
// recurringBills/electricity
{
  "name": "Luz", "expectedAmountCents": 21000,
  "dayOfMonth": 10, "startsOn": "2026-01-01", "tagId": "servicos"
}
```

| Regra | Quem garante |
|---|---|
| Só esses campos; só `tagId` é opcional | regra |
| `name` de 1 a 60 caracteres, `dayOfMonth` de 1 a 31, `startsOn` no formato de data | regra |
| Qualquer membro cria, altera e exclui | regra |
| Os meses não são gravados: [cada um sai deste cadastro](../../03-funcionalidades/01-principal/02-contas-recorrentes.md#os-meses-da-conta) | app |
| Um mês só tem a conta se o vencimento dele cai em `startsOn` ou depois | app |
| O mês [atrasado](../../02-negocio/01-glossario.md) também não é gravado: é o que não está pago em `entries` (com dono, ou com as contribuições no previsto) nem tem documento em `overdueMonths` | app |
| A coleção é pequena e sempre lida inteira | app |
| A exclusão apaga o documento; os lançamentos guardam a própria cópia do nome e da tag | app |

### Lançamentos

Todo o dinheiro que se movimenta fica em `entries`: uma consulta por `month` traz o mês inteiro. Não
há total gravado: o app calcula o que falta e as somas por tag e por membro. O `kind` diz o formato.

| `kind` | O que é |
|---|---|
| `recurringPayment` | O pagamento de uma conta no mês dela, também o de um mês atrasado com contribuições; sem `paidBy`, é o pagamento sem dono |
| `oneOffBill` | A conta avulsa |
| `contribution` | A parte de um pagamento ou de uma avulsa, posta por outro membro |
| `overduePayment` | O pagamento de um mês atrasado sem contribuições, feito num mês seguinte |

O que vale para todo lançamento com dono:

| Regra | Quem garante |
|---|---|
| O id é gerado, sem a forma `AAAA-MM_…`, para não ocupar o id de um pagamento; só o pagamento do mês tem essa forma | regra |
| `paidBy` é o `uid` de quem grava, e só ele altera ou exclui | regra |
| O autor altera só `amountCents` e `receiptFileId`; na conta avulsa, também `name`, `date` (e o `month`) e `tagId` | regra |
| O nome de quem pagou sai da lista, pelo `uid`: a troca de nome chega aos lançamentos antigos | app |
| `createdAt` é a hora do servidor, mostrada nos detalhes | regra |
| `receiptFileId` é um `files` de quem grava, novo no lote; ao pagar um [mês sem dono](#pagamento-sem-dono) ou trocar o tipo, pode ser um que já era dele | regra |
| O `hasEntries` de quem grava termina o lote em `true` | regra |
| Excluir leva o [comprovante](#comprovante) junto; o `hasEntries` fica | regra |
| `tagId` é opcional; a contribuição não o tem | regra |

#### Pagamento do mês

```json
// testing/entryFixtures.ts (PAYMENT_DOCUMENT)
// entries/2026-10_electricity
{
  "kind": "recurringPayment", "month": "2026-10", "recurringBillId": "electricity",
  "name": "Luz", "amountCents": 18735, "dueDay": 10, "expectedAmountCents": 21000,
  "tagId": "servicos", "paidBy": "uid-bruno.souza@exemplo.com",
  "receiptFileId": "f-receipt", "createdAt": "2026-10-10T15:00:00Z"
}
```

| Regra | Quem garante |
|---|---|
| Id `{month}_{recurringBillId}`: um segundo pagamento do mês é recusado, mesmo o do autor | id e regra |
| Não nasce se `overdueMonths` tem o mesmo id | regra |
| A conta existe na hora; depois pode ser excluída | regra |
| `month` vai até o próximo mês | regra |
| A conta vence naquele mês | app |
| `name`, `tagId`, `dueDay` e `expectedAmountCents` são cópias da conta no pagamento ou na primeira contribuição; o dia 31 vira 30 num mês de 30 | app |
| `amountCents` [começa no previsto e pode ser corrigido](../../03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md#registrar) | app |

#### Pagamento sem dono

```json
// testing/entryFixtures.ts (UNOWNED_PAYMENT_DOCUMENT)
// entries/2026-10_internet
{
  "kind": "recurringPayment", "month": "2026-10", "recurringBillId": "internet",
  "name": "Internet", "dueDay": 15, "expectedAmountCents": 12000,
  "tagId": "casa", "createdAt": "2026-10-09T15:00:00Z"
}
```

É o [mês com contribuições](../../03-funcionalidades/01-principal/08-contribuicao.md#o-mês-com-contribuições),
ainda sem quem pagou. O custo desse formato está no
[Débito Técnico](../03-debito-tecnico.md#o-pagamento-sem-dono-fica-entre-os-lançamentos).

| Regra | Quem garante |
|---|---|
| Não tem `paidBy`, `amountCents` nem `receiptFileId` | regra |
| O total é a soma das contribuições, e está pago quando ela alcança o `expectedAmountCents` | app |
| Nasce no lote da primeira contribuição e sai com a última | app |
| Qualquer membro o cria e apaga | regra |
| Pagar o mês é preencher `paidBy`, `amountCents`, `receiptFileId` e `createdAt`, por qualquer membro; conta no `month` dele, mesmo atrasado | regra |
| Virar contribuição, ou a contribuição virar este pagamento, é um lote, com o mesmo comprovante ou um novo | app e regra |

#### Conta avulsa

```json
// testing/entryFixtures.ts (ONE_OFF_BILL_DOCUMENT)
// entries/fridge
{
  "kind": "oneOffBill", "month": "2026-10", "name": "Conserto da geladeira",
  "amountCents": 35000, "date": "2026-10-12", "tagId": "casa",
  "paidBy": "uid-bruno.souza@exemplo.com",
  "receiptFileId": "f-receipt", "createdAt": "2026-10-12T15:00:00Z"
}
```

| Regra | Quem garante |
|---|---|
| `month` é o de `date`, e não passa do mês atual | regra |
| [O que se registra](../../03-funcionalidades/01-principal/04-conta-avulsa.md#o-que-se-registra): a data padrão e os limites dela | app |

#### Contribuição

```json
// testing/entryFixtures.ts (CONTRIBUTION_DOCUMENT)
// entries/c-ana
{
  "kind": "contribution", "month": "2026-10", "entryId": "2026-10_electricity",
  "amountCents": 4000, "paidBy": "uid-ana.souza@exemplo.com",
  "receiptFileId": "f-contribution", "createdAt": "2026-10-11T15:00:00Z"
}
```

| Regra | Quem garante |
|---|---|
| `entryId` é um pagamento (com dono ou sem) ou uma avulsa, que existe no fim do lote, com o mesmo `month` | regra |
| Sem `name`, `date`, `tagId`, `dueDay` e `expectedAmountCents`: vêm do lançamento que a recebe | regra |
| Quem pode contribuir, os 30% do previsto e a soma ([Contribuição](../../03-funcionalidades/01-principal/08-contribuicao.md)); duas gravações ao mesmo tempo podem passar do valor pago | app |

#### Pagamento atrasado

```json
// testing/entryFixtures.ts (OVERDUE_PAYMENT_DOCUMENT)
// entries/overdue-water
{
  "kind": "overduePayment", "month": "2026-11", "billMonth": "2026-10",
  "recurringBillId": "water", "name": "Água", "amountCents": 9000, "dueDay": 20,
  "expectedAmountCents": 9000, "tagId": "servicos",
  "paidBy": "uid-bruno.souza@exemplo.com",
  "receiptFileId": "f-receipt", "createdAt": "2026-11-05T15:00:00Z"
}
```

| Regra | Quem garante |
|---|---|
| `month` é o mês em que foi pago, e conta nele | app |
| `billMonth` é o mês da conta, anterior ao `month`, que não passa do atual | regra |
| O selo "De outubro" sai do `billMonth`, sem ler `overdueMonths` | app |
| Nasce no lote do `overdueMonths` `paidLater` que aponta para ele | regra |
| Excluí-lo apaga esse `overdueMonths`, e a conta volta a ficar atrasada | regra |

`dueDay`, o nome, a tag e o previsto são cópias, como no pagamento do mês.

### Mês atrasado pago depois ou pulado

```json
// testing/entryFixtures.ts (PAID_LATER_WATER_DOCUMENT)
// overdueMonths/2026-10_water
{
  "status": "paidLater", "month": "2026-10", "recurringBillId": "water",
  "entryId": "overdue-water", "name": "Água", "tagId": "servicos",
  "createdBy": "uid-bruno.souza@exemplo.com", "createdAt": "2026-11-05T15:00:00Z"
}
```

O `status` é `paidLater` (pago num mês seguinte) ou `skipped` (pulado), que não tem `entryId`. Fica
fora de `entries` porque não é dinheiro
([ADR-0011](../08-adrs/ADR-0011-mes-atrasado-em-colecao-propria.md)).

| Regra | Quem garante |
|---|---|
| Id `{month}_{recurringBillId}`, o do pagamento do mês: o mês fica pago, pago depois ou pulado, nunca dois | id e regra |
| `month` é anterior ao atual, a partir de 2026-10 | regra |
| O `entryId` é o pagamento atrasado que nasce no mesmo lote | regra |
| A conta existe na hora; depois pode ser excluída | regra |
| `name` e `tagId` (se houver) são cópias da conta, para as Puladas mostrarem a conta excluída | app |
| `createdBy` é quem grava, e `createdAt`, a hora do servidor | regra |
| Qualquer membro pula; mês com contribuições não se pula | regra |
| O `skipped` só sai pelo Desfazer (a regra deixa qualquer membro apagá-lo) | app |
| Pagar um mês pulado troca o `skipped` por `paidLater`, no lote do pagamento | regra |
| O `paidLater` só sai com o pagamento dele | regra |
| O mês estava mesmo atrasado | app |

O que os dois estados fazem na tela está em
[Atrasada](../../03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md#atrasada) e em
[Pular o mês](../../03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md#pular-o-mês).

### Comprovante

```json
// services/file/query/receiptFileQueryService.scenarios.ts (IMAGE_FILE)
// files/f-receipt
{
  "name": "recibo-conserto.jpg", "type": "image", "contentType": "image/jpeg",
  "sizeBytes": 120000, "uploadedBy": "uid-bruno.souza@exemplo.com"
}
```

```json
// services/file/getReceiptContentService.scenarios.ts (receiptOfAnotherMember)
// fileContents/f-receipt
{ "content": "<bytes>" }
```

São dois documentos para os detalhes lerem `files` em tempo real sem baixar os bytes, que só o
visualizador lê. Hoje todo arquivo é um comprovante, de um lançamento só. O porquê de ficarem no
Firestore está no [ADR-0005](../08-adrs/ADR-0005-comprovante-no-firestore.md).

| Regra | Quem garante |
|---|---|
| Registro e bytes entram e saem juntos; o lançamento novo exige os dois, e excluí-lo leva os dois | regra |
| Não sobra arquivo sem lançamento: a regra deixa quem salvou gravar ou apagar só os arquivos | app |
| O id é gerado antes do lote; a regra exige o mesmo nos dois | app e regra |
| `name` é o do arquivo escolhido, de 1 a 255 caracteres, mostrado nos detalhes e no visualizador | regra |
| `type` é `image`, com `contentType` `image/…` (JPEG, PNG, WebP, GIF, HEIC ou HEIF), ou `pdf`, com `application/pdf` | regra |
| `content` tem `sizeBytes` bytes, até 921600 (900 KB) ([Formatos e tamanho](../../03-funcionalidades/01-principal/05-comprovantes.md#formatos-e-tamanho)) | regra |
| Os bytes são mesmo do tipo registrado: o app confia no tipo que o Android informa | ninguém |
| `uploadedBy` é quem salva, e só ele exclui | regra |
| Todo membro lê um por id, nunca a lista | regra |
| Não há `update`: trocar cria os dois novos e apaga os antigos no lote do lançamento | regra |

### Celular

```json
// services/pushToken/save/savePushTokenService.scenarios.ts (SAVED_PUSH_TOKEN)
// pushTokens/ExponentPushToken[celular-do-bruno]
{ "uid": "uid-bruno.souza@exemplo.com" }
```

| Regra | Quem garante |
|---|---|
| O id é o token do Expo, `ExponentPushToken[…]`; as regras não conferem o formato | app |
| Quem entra no celular grava o mesmo token com o próprio `uid`, e o documento troca de dono | regra |
| Todo membro lê a coleção, porque quem envia busca os tokens dos outros | regra |
| Cada um grava e apaga só o token com o próprio `uid` | regra |
| Quem sai da lista deixa o token; quem envia [filtra pelos `uid` da lista](../../03-funcionalidades/02-suporte/04-notificacoes.md#lançamento-registrado) | app |

### Tags

```json
// testing/tagFixtures.ts (THREE_TAGS_DOCUMENT)
// settings/tags
{
  "items": {
    "casa": { "name": "Casa", "nameKey": "casa", "color": "wood" },
    "servicos": { "name": "Serviços", "nameKey": "servicos", "color": "blue" },
    "saude": { "name": "Saúde", "nameKey": "saude", "color": "plum" }
  }
}
```

A chave de cada item é o id que vai no `tagId`. Uma leitura traz todas.

| Regra | Quem garante |
|---|---|
| Só o campo `items`, um item por gravação; o documento não se apaga | regra |
| `nameKey` é o nome em minúsculas e sem acento, e não se repete | app (transação) |
| `color` é uma [das oito cores](../../03-funcionalidades/02-suporte/02-tags.md#cores) do código | app |
| Tag usada por uma conta, recorrente ou avulsa, não é excluída | app |

### Versão mínima

```json
// services/appSettings/findMinimumAppVersionService.scenarios.ts (version) e, da raiz,
// apps/admin/migrations/test-setup.ts (minVersion)
// settings/app
{ "version": "0.5.0", "minVersion": "0.5.0" }
```

| Regra | Quem garante |
|---|---|
| Qualquer um lê, até sem entrar: a tela de atualização vem antes do login | regra |
| Ninguém grava pelo app: só as [migrações](../02-operacao/01-migracoes-de-dados.md#a-versão-do-banco) | regra |
| Ausente ou fora do formato `0.5.0`, o app abre como antes ([Versão mínima](../../03-funcionalidades/02-suporte/01-acesso.md#versão-mínima)) | app |
| `minVersion` é o campo [dos apps antigos](../03-debito-tecnico.md#o-minversion-ao-lado-do-version), com o mesmo valor | app (migração) |
