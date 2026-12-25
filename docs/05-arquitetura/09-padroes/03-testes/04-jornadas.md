# Jornadas de Teste

**As jornadas são quem desenvolve testando o app à mão, num emulador, para achar bugs e ver o estado
do app.** O que elas acham vira um teste mais barato ([Em que camada testar](01-camadas.md)) ou uma
nota da tela. A ferramenta é o Maestro, pela linha de comando, e tudo fica em `journeys/`. O porquê
está no [ADR-0013](../../08-adrs/ADR-0013-jornada-explora.md). Como a IA explora o app está na
*skill* `app-journeys`.

## As peças e onde rodam

**No PC ficam o aparelho e o servidor do adb; o resto roda no container da IA.** O diagrama a seguir
mostra por onde cada peça chega à outra.

```mermaid
flowchart TD
  accTitle: Onde rodam as peças das jornadas
  subgraph container["Container da IA"]
    maestro["Maestro"]
    data["Servidor de dados"]
    inspect["Leitura da tela"]
    metro["Metro"]
    firebase[("Emuladores do Firebase")]
  end
  subgraph pc["PC de quem desenvolve"]
    adb["Servidor do adb"]
    app["App no aparelho Android"]
  end
  maestro -->|"comanda por localhost:5037"| adb
  inspect -->|"lê os nós e captura por localhost:5037"| adb
  adb -->|"toca, digita e lê a tela"| app
  maestro -->|"pede um cenário por localhost:4020"| data
  data -->|"zera e grava os dados por localhost:8080"| firebase
  app -->|"baixa o JavaScript por 127.0.0.1:8081, levado pelo adb"| metro
  app -->|"entra, lê e grava por 127.0.0.1, levado pelo adb"| firebase
```

- **O aparelho é um emulador, um redroid ou um celular:** o container não tem a aceleração de *hardware*
  de que o emulador precisa. Com mais de um no adb, `ANDROID_SERIAL` escolhe.
- **O servidor de dados existe só durante a rodada.** O motor de *scripts* do Maestro só fala HTTP,
  então a lógica dos dados fica em TypeScript.
- **O app é o build de debug,** que baixa o JavaScript do Metro: só mudança nativa pede um build novo.
  Os dados são de teste, nos emuladores, e nunca no projeto real.
- **O emulador é um Android 15.** No 16, cada toque das jornadas leva 10 s em vez de 2.

## O fluxo de uma jornada

**Uma rodada são dois comandos, no container:**

- **`pnpm journeys:stack`** sobe os emuladores do Firebase e o Metro, apontando o app para eles.
- **`pnpm journeys:test`** roda os fluxos guardados, um só (pelo caminho) ou uma tag (`tag:share`).

O diagrama a seguir mostra um fluxo, que sempre começa por `journeys/steps/startAs.yaml`. A lista é a de
e-mails permitidos.

```mermaid
sequenceDiagram
  accTitle: Um fluxo das jornadas, do começo ao fim
  participant data as Servidor de dados
  participant maestro as Maestro
  participant app as App no aparelho
  participant firebase as Emuladores do Firebase
  maestro->>data: pede o cenário reset
  data->>firebase: zera o banco e grava a lista
  data-->>maestro: contas, com o link
  maestro->>app: abre sem sessão
  maestro->>app: abre o link da conta
  app->>firebase: entra e escuta a lista
  maestro->>app: toca e confere
  Note over maestro: captura cada estado<br/>conferido
```

- **A conta é inventada,** uma por perfil: admin, membro e fora da lista
  (`journeys/stack/scenarios/accounts.ts`). O link dela só entra com o app nos emuladores.
- **O compartilhamento de um comprovante** é feito pelo adb, no cenário `shareReceipt`
  (`journeys/stack/scenarios/share.ts`), porque o app de arquivos muda com a versão e o idioma.
- **Cada rodada grava** o `report.xml` e as capturas em `journeys/.local/captures/`, fora do Git.
- **Os fluxos rodam um depois do outro,** porque cada um apaga o banco inteiro. Um dado que muda no
  meio do fluxo é outro cenário pedido ao servidor de dados.

## Os fluxos guardados

**Um fluxo só fica guardado quando ao menos uma verificação dele roda só no aparelho,** ou quando a
pessoa pede. Hoje são estes:

| Fluxo | O que só o aparelho confere |
|---|---|
| os quatro de `share/` | o compartilhamento de outro app e a leitura do valor no comprovante |
| `entries/memberOpensReceiptOfAnotherMember` | o PDF desenhado pela biblioteca nativa |
| `home/memberPaysRecurringBill` | o arquivo escolhido no seletor do Android |
| `payments/memberRegistersOneOffBillWithReducedReceipt` | o seletor de arquivos e a redução da imagem |
| `recurringBills/memberCreatesBill` | o toque no campo da data e o calendário do Android |
| `tags/memberCreatesTag` | a comparação de nomes sem acento no Hermes |

## As notas das telas

**Uma tela pode ter uma nota em `journeys/pages/<funcionalidade>/<Página>.md`:** como chegar, que
cenário dá cada estado e as armadilhas. Só entra o que nem a tela nem a documentação dela dizem. Ela
muda no mesmo *commit* do código que descreve.

## Onde fica cada arquivo

**A pasta diz quem roda o arquivo:** o Maestro, `deviceChecks/` e `steps/`; o Node ou o *shell*,
`stack/`. O que entra em cada uma está em `journeys/CLAUDE.md`.

```text
journeys/
  deviceChecks/  as jornadas guardadas, uma pasta por funcionalidade
  pages/         as notas das telas
  steps/         os passos que os fluxos repetem e o request.js, que pede um cenário
  stack/         o que o Node ou o shell roda
    commands/    os comandos pnpm journeys:stack, :test, :inspect e :seed
    runner/      o servidor de dados
    scenarios/   os cenários, as contas de teste e os arquivos deles (fixtures/)
    shared/      o projeto do app, as portas e a conexão com os emuladores
  .local/        fora do Git: os fluxos descartáveis, por branch, e as capturas
```

Em `stack/`, os imports só descem, na ordem de cima para baixo, e o lint (`journeys/oxlint.config.ts`)
recusa o contrário.
