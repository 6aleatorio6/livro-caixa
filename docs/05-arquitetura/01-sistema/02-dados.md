# Modelo de Dados

O banco é o Firestore. Esta página mostra o que cada documento guarda, quem mexe nele e que tela o lê.
Quem muda uma dessas coisas no código muda a página no mesmo *commit*.

## O mapa

| Coleção | O que guarda | Id do documento |
|---|---|---|
| [`recurringBills`](#conta-recorrente) | As contas que se repetem todo mês | Gerado |
| [`entries`](#lançamentos) | O dinheiro: pagamentos, contas avulsas e contribuições | `2026-10_{conta}` no pagamento do mês; gerado nos outros |
| [`overdueMonths`](#mês-atrasado) | Os meses atrasados que foram pagos depois ou pulados | `2026-10_{conta}` |
| [`files`](#comprovante) | O nome, o tipo e o tamanho de cada comprovante | Gerado |
| [`fileContents`](#comprovante) | Os bytes do comprovante | O mesmo de `files` |
| [`allowedEmails`](#pessoa) | Quem pode entrar no app | O e-mail, em minúsculas |
| [`pushTokens`](#celular) | Os celulares que recebem notificações | O token do Expo |
| [`settings/tags`](#tags) | Todas as tags, num documento só | `tags` |
| [`settings/app`](#versão-mínima) | A versão mínima do app | `app` |

O diagrama a seguir mostra o campo que leva de um documento a outro.

```mermaid
flowchart TD
  accTitle: Que campo leva de um documento a outro
  overdue["overdueMonths"] -->|"entryId"| late
  subgraph entries["entries"]
    late["Pagamento atrasado"]
    contribution["Contribuição"] -->|"entryId"| payment["Pagamento do mês"]
    contribution -->|"entryId"| oneOff["Conta avulsa"]
  end
  late -->|"recurringBillId"| bills["recurringBills"]
  payment -->|"recurringBillId"| bills
  overdue -->|"recurringBillId"| bills
  entries -->|"receiptFileId"| files["files"]
  files -->|"mesmo id"| contents["fileContents"]
```

Duas ligações ficam fora do desenho, porque quase todo documento as tem: a pessoa, pelo `uid`, e a tag, pelo
`tagId`.

## Convenções

| O quê | Como é gravado | Exemplo |
|---|---|---|
| Dinheiro | Centavos, em número inteiro, para a soma fechar | R$ 210,00 é `21000` |
| Dia | Texto, para o fuso do celular não trocar a data | `"2026-10-12"` |
| Mês | Texto | `"2026-10"` |
| Hora | `Timestamp`, com a hora do servidor | `createdAt` |
| Pessoa | O `uid` do login, nunca o nome | `"uid-bruno"` |
| Tag | A chave dela em `settings/tags` | `"casa"` |
| Campo sem valor | Não é gravado, nem como `null` | |

## O que não está no banco

O app calcula estes a cada vez, então não há onde procurá-los:

- **Os meses de uma conta:** saem do dia do vencimento e da data de início dela
  ([Os meses da conta](../../03-funcionalidades/01-principal/02-contas-recorrentes.md#os-meses-da-conta)).
- **A conta atrasada:** é o mês que já passou e não está pago em `entries` nem aparece em `overdueMonths`.
- **Os totais:** o do mês, o que falta pagar e as somas por tag e por membro.
- **O nome de quem pagou:** vem de `allowedEmails`, pelo `uid`. Quem troca de nome aparece com o novo também
  nos lançamentos antigos.

## Os documentos

Todo campo é obrigatório, salvo o que diz "opcional" ou quando falta. Os valores vêm dos dados de teste do app
(`shared/testing/` e os `*.scenarios.ts` dos serviços), com os ids encurtados e a hora escrita como texto.

### Conta recorrente

```json
// recurringBills/electricity
{
  "name": "Luz",
  "expectedAmountCents": 21000,    // o valor previsto
  "dayOfMonth": 10,                // o dia do vencimento
  "startsOn": "2026-01-01",        // a conta existe nos vencimentos a partir daqui
  "tagId": "servicos"              // opcional
}
```

### Lançamentos

Uma consulta pelo `month` traz todo o dinheiro do mês. O `kind` diz o que é cada um:

| `kind` | O que é |
|---|---|
| `recurringPayment` | O [pagamento de uma conta](#pagamento-do-mês) no mês dela |
| `recurringPayment`, sem `paidBy` | O mês que só tem contribuições: o [pagamento sem dono](#pagamento-sem-dono) |
| `oneOffBill` | A [conta avulsa](#conta-avulsa) |
| `contribution` | A [parte que um membro pôs](#contribuição) num pagamento ou numa avulsa |
| `overduePayment` | O [pagamento de um mês atrasado](#pagamento-atrasado), feito num mês seguinte |

#### Pagamento do mês

```json
// entries/2026-10_electricity
{
  "kind": "recurringPayment",
  "month": "2026-10",
  "recurringBillId": "electricity",
  "amountCents": 18735,                   // o valor pago
  "paidBy": "uid-bruno",                  // quem registrou
  "receiptFileId": "f-receipt",           // o comprovante
  "createdAt": "2026-10-10T15:00:00Z",

  // cópias da conta:
  "name": "Luz",
  "expectedAmountCents": 21000,
  "dueDay": 10,                           // o dia em que venceu neste mês
  "tagId": "servicos"                     // opcional
}
```

- **O id tem o mês e a conta,** e por isso cada mês tem um pagamento só.
- **As cópias guardam o que valia na hora.** Mudar ou excluir a conta não muda o que já foi pago.

#### Pagamento sem dono

```json
// entries/2026-10_internet
{
  "kind": "recurringPayment",
  "month": "2026-10",
  "recurringBillId": "internet",
  "createdAt": "2026-10-09T15:00:00Z",

  // cópias da conta:
  "name": "Internet",
  "expectedAmountCents": 12000,
  "dueDay": 15,
  "tagId": "casa"                         // opcional
}
```

- **É o pagamento do mês sem `paidBy`, `amountCents` nem `receiptFileId`.** Ele só existe para as contribuições
  terem a que apontar: nasce com a primeira e sai com a última.
- **Está pago** quando a soma das contribuições alcança o `expectedAmountCents`.
- **Quem paga o mês** preenche os três campos neste mesmo documento, e o `createdAt` passa a ser a hora do pagamento.
- **O custo desse formato** está no [Débito Técnico](../03-debito-tecnico.md#o-pagamento-sem-dono-fica-entre-os-lançamentos).

#### Conta avulsa

```json
// entries/fridge
{
  "kind": "oneOffBill",
  "month": "2026-10",                     // sempre o mês da data
  "date": "2026-10-12",
  "name": "Conserto da geladeira",
  "amountCents": 35000,
  "tagId": "casa",                        // opcional
  "paidBy": "uid-bruno",
  "receiptFileId": "f-receipt",
  "createdAt": "2026-10-12T15:00:00Z"
}
```

#### Contribuição

```json
// entries/c-ana
{
  "kind": "contribution",
  "month": "2026-10",                     // o mesmo do lançamento que a recebe
  "entryId": "2026-10_electricity",       // o lançamento que a recebe
  "amountCents": 4000,
  "paidBy": "uid-ana",
  "receiptFileId": "f-contribution",
  "createdAt": "2026-10-11T15:00:00Z"
}
```

O nome e a tag não estão aqui: vêm do lançamento que a recebe.

#### Pagamento atrasado

```json
// entries/overdue-water
{
  "kind": "overduePayment",
  "month": "2026-11",                     // o mês em que foi pago, e onde ele conta
  "billMonth": "2026-10",                 // o mês da conta
  "recurringBillId": "water",
  "amountCents": 9000,
  "paidBy": "uid-bruno",
  "receiptFileId": "f-receipt",
  "createdAt": "2026-11-05T15:00:00Z",

  // cópias da conta:
  "name": "Água",
  "expectedAmountCents": 9000,
  "dueDay": 20,
  "tagId": "servicos"                     // opcional
}
```

O mês atrasado que já tem contribuições não usa este formato: ele é pago no próprio
[pagamento sem dono](#pagamento-sem-dono).

### Mês atrasado

```json
// overdueMonths/2026-10_water
{
  "status": "paidLater",                  // ou "skipped", o mês pulado
  "entryId": "overdue-water",             // o pagamento atrasado; o pulado não tem
  "month": "2026-10",                     // o mês da conta
  "recurringBillId": "water",
  "createdBy": "uid-bruno",
  "createdAt": "2026-11-05T15:00:00Z",

  // cópias da conta:
  "name": "Água",
  "tagId": "servicos"                     // opcional
}
```

- **O id é o que o pagamento do mês teria.** Assim, um mês está pago, pago depois ou pulado, nunca dois.
- **Fica fora de `entries` porque não é dinheiro**
  ([ADR-0011](../08-adrs/ADR-0011-mes-atrasado-em-colecao-propria.md)).

### Comprovante

```json
// files/f-receipt
{
  "name": "recibo-conserto.jpg",          // o nome do arquivo escolhido
  "type": "image",                        // ou "pdf"
  "contentType": "image/jpeg",
  "sizeBytes": 120000,
  "uploadedBy": "uid-bruno"
}

// fileContents/f-receipt
{
  "content": "<bytes>"
}
```

- **São dois documentos** para os detalhes mostrarem o nome sem baixar o arquivo. Os bytes só são lidos quando o
  comprovante abre.
- **Cada comprovante é de um lançamento só.** Trocar cria um par novo e apaga o antigo.
- **Ninguém confere se os bytes são do tipo registrado:** o app confia no que o Android informa.

Os tipos e o tamanho aceitos estão em
[Formatos e tamanho](../../03-funcionalidades/01-principal/05-comprovantes.md#formatos-e-tamanho), e o porquê de
o arquivo ficar no Firestore, no [ADR-0005](../08-adrs/ADR-0005-comprovante-no-firestore.md).

### Pessoa

```json
// allowedEmails/bruno.souza@exemplo.com
{
  "name": "Bruno Souza",                  // falta até a primeira entrada
  "uid": "uid-bruno",                     // falta até a primeira entrada
  "isAdmin": false,                       // só muda pelo console do Firebase
  "hasEntries": true                      // já registrou algum lançamento
}
```

O `hasEntries` vira `true` no primeiro lançamento e não volta, nem se a pessoa excluir todos. Com ele, o e-mail
não sai mais da lista.

### Celular

```json
// pushTokens/ExponentPushToken[celular-do-bruno]
{
  "uid": "uid-bruno"                      // quem está logado nesse celular
}
```

Quando outra pessoa entra no mesmo celular, o documento passa a ter o `uid` dela. Quem sai da lista de e-mails deixa
o documento aqui, e
[quem envia o ignora](../../03-funcionalidades/02-suporte/04-notificacoes.md#lançamento-registrado).

### Tags

```json
// settings/tags
{
  "items": {
    "casa": {                             // a chave é o que vai no tagId
      "name": "Casa",
      "nameKey": "casa",                  // sem maiúsculas nem acentos, para não repetir
      "color": "wood"
    },
    "servicos": { "name": "Serviços", "nameKey": "servicos", "color": "blue" }
  }
}
```

As cores são [as oito do código](../../03-funcionalidades/02-suporte/02-tags.md#cores).

### Versão mínima

```json
// settings/app
{
  "version": "0.5.0",                     // abaixo dela, o app só mostra a tela de atualização
  "minVersion": "0.5.0"                   // o mesmo valor, para os apps antigos
}
```

Qualquer um lê este documento, mesmo sem entrar, e só as
[migrações](../02-operacao/01-migracoes-de-dados.md#a-versão-do-banco) o gravam. Se ele falta ou o valor não é uma versão, o app [abre normalmente](../../03-funcionalidades/02-suporte/01-acesso.md#versão-mínima).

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
