# Jornadas de Teste

**As jornadas são quem desenvolve testando o app à mão, num emulador, para achar e analisar bugs e
ver o estado do app.** O que elas acham vira um teste mais barato (de página, de contrato, de unidade
ou de regras, em [Testes](01-camadas.md)) ou uma nota da tela. A ferramenta é o Maestro, pela linha de
comando: a IA explora o app com fluxos descartáveis, lê a tela pelo adb e guarda como fluxo só o
caminho que confere algo que roda no aparelho. Tudo fica em `journeys/`, na raiz do repositório.

## As peças e onde rodam

O diagrama a seguir mostra o que roda no PC de quem desenvolve, o que roda no container em que a IA
trabalha e por qual endereço cada peça chega à outra.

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

- **No PC, só o aparelho Android, com o app:** o emulador Android, um container do redroid ou um
  celular conectado. O container não roda um emulador, porque não tem aceleração de hardware. Com mais
  de um aparelho no adb, a variável `ANDROID_SERIAL` escolhe o da rodada; sem ela, a rodada para e lista
  os aparelhos.
- **No container, o Maestro, o Metro e os emuladores do Firebase** (Auth na porta 9099 e Firestore
  na 8080). O Java, o Maestro e o adb são os do PC, emprestados ao container.
- **O servidor de dados existe só durante a rodada**, na porta 4020. O Maestro roda os scripts dos
  fluxos num motor próprio, sem Node e sem TypeScript, e só consegue falar HTTP para fora do fluxo.
  Por isso a lógica dos dados fica num servidor em TypeScript, e o fluxo só diz o nome do cenário
  que quer: zerar os dados, liberar um e-mail, tirar a marca de admin.
- **A leitura da tela** (`pnpm journeys:inspect`) e as capturas usam o adb direto, sem o Maestro.
- **O container divide a rede com o PC**, então o `localhost` de um é o do outro. O Maestro chega
  ao aparelho pelo servidor do adb do PC. O app procura o Metro e os emuladores do Firebase no
  `127.0.0.1` do próprio aparelho, e o `adb reverse` de cada porta, que a rodada refaz, os leva ao PC.
  Assim o mesmo caminho serve ao emulador, ao redroid e ao celular. O `10.0.2.2`, o endereço do PC
  visto de dentro do emulador, não existe no redroid nem no celular, e o `apps/mobile/firebase.json`
  impede o React Native Firebase de trocar o `127.0.0.1` por ele.
- **O app é o build de debug**, que não traz o JavaScript dentro dele: a cada abertura, baixa o
  código do Metro. Mudar o código do app não pede um build novo; mudar o código nativo pede.
- **Contra os emuladores do Firebase**, com dados de teste, e não contra o projeto real.
- **O emulador é um Android 15**, com a imagem padrão, sem o Google Play, e com as barras de status
  e de navegação. No Android 16, a splash do app deixa a janela presa numa animação que nunca
  termina, e cada toque das jornadas passa a levar 10 s em vez de 2; no Android 15 isso não
  acontece. Quem usa o app não percebe, porque um toque de verdade não espera a animação.
- **A tela preta só vale para quem voltar à imagem ATD**, a imagem de testes do Google: ela liga com
  o desenho dos apps desligado, e as capturas saem pretas. O `pnpm android` e o `pnpm journeys:test`
  ligam o desenho, e ele vale até o emulador reiniciar.

## O fluxo de uma jornada

Uma rodada são dois comandos, no container:

- **`pnpm journeys:stack`** (`journeys/stack/commands/stack.sh`) sobe a pilha: os emuladores do Firebase
  e o Metro, com `EXPO_PUBLIC_USE_FIREBASE_EMULATOR=true`. É essa variável que aponta o app para os
  emuladores, então o Metro tem de ser o da pilha, e não o de um `pnpm mobile start`. A pilha não sobe se
  uma das portas dela já estiver ocupada, e, se um dos dois cair, o outro cai junto.
- **`pnpm journeys:test`** (`journeys/stack/commands/test.ts`) liga o desenho dos apps no emulador
  Android e desliga as animações dele, que pesam em cada troca de tela, apaga as rodadas antigas, liga o
  servidor de dados e passa ao Maestro os fluxos de `journeys/deviceChecks/`. Também roda um fluxo só
  (`pnpm journeys:test <caminho do fluxo>`) ou os de uma funcionalidade (`pnpm journeys:test tag:share`).

Cada fluxo passa pelos mesmos passos, que o diagrama a seguir mostra: o Maestro pede os dados
zerados, abre o app, entra numa conta e confere a tela.

```mermaid
sequenceDiagram
  accTitle: Um fluxo das jornadas, do começo ao fim
  box Container da IA
    participant maestro as Maestro
    participant data as Servidor de dados
    participant firebase as Emuladores do Firebase
    participant metro as Metro
  end
  box PC de quem desenvolve
    participant app as App no emulador
  end
  maestro->>data: pede o cenário reset
  data->>firebase: wrap: apaga o Firestore e grava a lista de e-mails permitidos
  data-->>maestro: devolve as contas de teste, com o link de cada uma
  maestro->>app: abre o app limpo, sem sessão
  app->>metro: pede o JavaScript
  metro-->>app: devolve o código apontado para os emuladores
  maestro->>app: abre o link de teste da conta
  app->>firebase: entra com a conta Google inventada
  app->>firebase: acompanha o e-mail na lista de permitidos
  maestro->>app: toca, digita e confere a tela
  Note over maestro: guarda uma captura de cada estado conferido
```

Todo fluxo começa pelo passo `journeys/steps/startAs.yaml`, com o perfil da conta (`admin`,
`member` ou `outsider`), que faz os dois primeiros passos:

1. **Zera os dados.** O cenário `reset` do servidor de dados apaga o Firestore do emulador e grava
   a lista de e-mails permitidos com as contas de teste. O servidor grava como dono do projeto, pela
   mesma biblioteca do teste das regras, o que passa por cima das regras de segurança.
2. **Entra numa conta.** O passo `journeys/steps/signInAs.yaml` abre o app limpo, sem sessão,
   espera a tela de login, abre o link de teste da conta
   ([Como a IA entra numa conta](#como-a-ia-entra-numa-conta)) e só termina quando a entrada
   termina: daí em diante, a tela é a do perfil da conta.
3. **Confere a tela.** O fluxo toca, digita, confirma o que tem de aparecer e o que não pode
   aparecer, e tira uma captura de cada estado conferido. Um passo que muda os dados no meio do
   fluxo, como tirar um e-mail da lista com o app aberto, pede outro cenário ao servidor de dados.

**O resultado da rodada fica em `journeys/.local/captures/<data e hora>/`**, fora do Git: o
relatório JUnit (`report.xml`), com o tempo de cada fluxo, e uma pasta por fluxo, com as capturas e
o log do aparelho. Cada rodada apaga as antigas e deixa as 5 últimas.

**Os fluxos rodam um depois do outro.** Cada um apaga o Firestore inteiro, e o app é uma família
por banco: dois ao mesmo tempo apagariam os dados um do outro.

## Como a IA explora o app

A IA usa o app pelos mesmos comandos de uma rodada, sem um servidor MCP no meio:

- **Antes de explorar uma tela**, lê a nota dela ([As notas das telas](#as-notas-das-telas)).
- **Para mexer no app**, escreve um fluxo descartável em `journeys/.local/explore/<branch>/`, fora do
  Git, que começa como uma jornada (`startAs`) e vai até a tela que interessa, e o roda com
  `pnpm journeys:test`. O app fica na tela em que o fluxo parou, e o passo seguinte é outro fluxo
  curto, que continua dali.
- **Para pôr os dados de um estado**, `pnpm journeys:seed <cenário>` roda um cenário de
  `journeys/stack/scenarios/scenarios.ts` no Firestore dos emuladores, sem o Maestro e sem aparelho (o
  `shareReceipt` é a exceção, porque manda o arquivo pelo adb). Os parâmetros vão como `PARAM=valor`,
  e o comando se recusa a rodar durante uma rodada. O `reset` com o app aberto derruba as leituras
  dele: feche o app antes, como o `startAs` faz.
- **Para ler a tela**, `pnpm journeys:inspect <texto>` imprime só os elementos pedidos, com o
  tamanho e a posição em dp, a unidade do design. Um botão de 48 × 48 aparece como
  `48 × 48 dp`, sem passar pela imagem.
- **Para ver a tela**, a captura do adb, só quando a cor ou a composição importam.

O MCP do Maestro, que fazia esse papel antes, saiu: cada rodada derrubava a conexão dele, e cada
resposta trazia a tela inteira para a conversa da IA.

### Os rascunhos

**Os fluxos descartáveis ficam numa pasta por branch**, com o nome da branch sem o `#`. A primeira
linha de cada um é um comentário que diz o que ele faz, seguida de `# Uso:` com o estado que ele
precisa. Antes de escrever outro, a IA lista essas primeiras linhas.

No fim da branch há uma triagem: um seed útil vira um cenário em `journeys/stack/scenarios/scenarios.ts`,
uma sequência de telas repetida vira um passo em `journeys/steps/` e uma armadilha vira uma linha na nota
da tela. Depois a pasta daquela branch, e só ela, é apagada.

## As notas das telas

**Cada tela pode ter uma nota em `journeys/pages/<funcionalidade>/<Página>.md`**, com o mesmo nome da
página em `apps/mobile/src/features/`. Ela diz como chegar à tela, que cenário dá cada estado e quais
são as armadilhas. Só entra o que nem a tela nem a documentação dela dizem e que poupa um passo da
próxima sessão.

- A nota nasce quando há o que escrever, e não existe nota vazia.
- O que a exploração descobre é escrito no mesmo commit do código que ela descreve. Uma linha errada é
  corrigida ou apagada na hora.
- Um contorno para um comando do próprio projeto não é nota: o comando ganha a opção.
- Como vários agentes dividem um aparelho, o agente que não pode escrever a nota devolve as linhas, e
  quem coordena as escreve.

## Os fluxos guardados

**Um fluxo só fica guardado quando ao menos uma verificação dele roda só no aparelho** (o Hermes, um
módulo nativo, um seletor do Android, uma intent de outro app), ou quando a pessoa pede. Hoje são
estes:

| Fluxo | O que só o aparelho confere |
|---|---|
| os quatro de `share/` | o compartilhamento de outro app e a leitura do valor no comprovante |
| `entries/memberOpensReceiptOfAnotherMember` | o PDF desenhado pela biblioteca nativa |
| `home/memberPaysRecurringBill` | o arquivo escolhido no seletor do Android |
| `payments/memberRegistersOneOffBillWithReducedReceipt` | o seletor de arquivos e a redução da imagem |
| `recurringBills/memberCreatesBill` | o toque no campo da data e o calendário do Android |
| `tags/memberCreatesTag` | a comparação de nomes sem acento no Hermes |

## Onde fica cada arquivo

```text
journeys/
  oxlint.config.ts  o lint das jornadas (pnpm lint:journeys)
  .lintstagedrc.mjs o que o commit confere nos arquivos das jornadas
  deviceChecks/     as jornadas guardadas, uma pasta por funcionalidade
  pages/            as notas das telas, uma por página do app
  steps/            o que os fluxos chamam: startAs, signInAs, pickFile (do seletor de arquivos do
                    Android ao arquivo em Downloads), assertNoErrors e request.js, que pede um cenário
  stack/            o que o Node ou o shell roda
    commands/       os comandos pnpm journeys:stack, :test, :inspect e :seed
    runner/         o servidor de dados, de pé durante a rodada
    scenarios/      os cenários, as contas de teste e os arquivos que eles usam (fixtures/)
    shared/         o projeto do app, as portas e a conexão com o Firestore dos emuladores
  .local/           fora do Git: os fluxos descartáveis, por branch, e as capturas das rodadas
```

As pastas são separadas por onde cada arquivo roda. O Maestro roda o que está em `deviceChecks/` e em
`steps/`, inclusive o `request.js`, no motor dele. O resto é de `stack/`, onde os imports só descem:

| Pasta | Importa de |
|---|---|
| `commands/` | `runner/`, `scenarios/` e `shared/` |
| `runner/` | `scenarios/` e `shared/` |
| `scenarios/` | `shared/` |
| `shared/` | nada de `journeys/` |

O lint (`pnpm lint:journeys`, que também roda no commit) recusa um import que sobe. Quem registra a
regra é o `journeys/CLAUDE.md`, que também diz onde entra cada coisa nova: um passo, quando vários
fluxos repetem a mesma sequência de telas; um cenário, para todo dado que um fluxo precisa.

## Como a IA entra numa conta

**A jornada entra por um link, `livrocaixa://test-sign-in?email=…&name=…`, com uma conta Google
inventada.** No lugar do token do Google, o app manda ao emulador do Auth um JSON com a identidade
(`sub`, `email`, `email_verified` e `name`), que ele aceita sem uma conta de verdade. O provedor
continua sendo o Google, como no login real, então as regras de acesso valem do mesmo jeito.

- **O link só funciona com o app nos emuladores.** No APK da família, ele volta para o login sem
  entrar.
- **Uma conta por perfil**, com dados de exemplo:
  - Ana Souza, `ana.souza@exemplo.com`: admin;
  - Bruno Souza, `bruno.souza@exemplo.com`: membro;
  - Carla Lima, `carla.lima@exemplo.com`: fora da lista de e-mails permitidos.
- **O nome que o app mostra vem da lista de e-mails permitidos**, e o começo de cada fluxo grava as
  contas com o nome, como o admin faria. O JSON também leva o nome, que o emulador grava na conta,
  como o Google faz.
- **O login real pelo Google fica para uma pessoa conferir**, porque o emulador não o reproduz.

## O compartilhamento de comprovantes

O Maestro comanda o aparelho inteiro, não só o app. A jornada pode fazer o que a família faz: abrir
outro app, compartilhar uma imagem ou um PDF e escolher o Livro-Caixa
([Comprovantes](../../../03-funcionalidades/01-principal/05-comprovantes.md)).

**A jornada chega à tela de compartilhar por um comando do adb, e não pelo app de arquivos**, que muda
com a versão e o idioma do Android. O cenário `shareReceipt` (`journeys/stack/scenarios/share.ts`) faz o
que o Android faz quando a pessoa escolhe o Livro-Caixa: o servidor de dados roda neste container, que
tem o adb, e o fluxo só pede o cenário com o nome do arquivo de `journeys/stack/scenarios/fixtures/`.

1. `adb push` do arquivo para `/sdcard/Download` e um `MEDIA_SCANNER_SCAN_FILE`, para a MediaStore dar
   um `_id` ao arquivo (a `content query` em `content://media/external/downloads` o mostra).
2. `am start -a android.intent.action.SEND -t <tipo> -d <endereço> --eu android.intent.extra.STREAM
   <endereço> --grant-read-uri-permission -n dev.leonardolf.livrocaixa/.MainActivity`, com o
   `content://media/external/downloads/<id>` nos dois lugares. O endereço também em `-d` porque o
   `--grant-read-uri-permission` só vale para o que está no `data` ou no `ClipData`, e o `am` não
   monta o `ClipData` do `EXTRA_STREAM`: sem o `-d` o app abre, mas falha ao ler o arquivo (`has no
   access to content://…`).
3. Os fluxos começam com o app aberto no Início: a intent chega ao app que está rodando, como quando
   a pessoa compartilha com ele já aberto.

O Livro-Caixa aparece entre os destinos: `cmd package query-activities -a
android.intent.action.SEND -t application/pdf` lista a `MainActivity` do app.

## Decisões

### 2026-12-25: os comandos e os dados em `stack/`

**O que ficou:** os quatro comandos, que estavam soltos na raiz de `journeys/`, e a pasta `data/`
foram para `stack/`, separados em `commands/`, `runner/`, `scenarios/` e `shared/`. O `request.js`, que
quem roda é o Maestro, foi para `steps/`.

**Por quê:** a raiz misturava comandos e configuração, e `data/` juntava os cenários, o servidor, a
conexão com os emuladores e um script do Maestro.

**Opções descartadas:**

- **Só uma pasta `commands/`:** deixaria a ligação com o emulador no meio dos dados de teste.
- **Manter os comandos na raiz:** cada ferramenta nova entraria solta.

### 2026-12-25: notas por tela e menos fluxos guardados

**O que ficou:** as notas por tela, os rascunhos por branch e só 9 dos 22 fluxos, os que conferem algo
no aparelho. Os outros 13 foram apagados, porque cada verificação deles já tem um teste mais barato.
A pasta deles passou de `flows/` para `deviceChecks/`: "flow" é o nome que o Maestro dá a qualquer
YAML, passos e rascunhos também, e a pasta agora guarda o que só o aparelho confere.

**Por quê:** de 2026-11-08 a 2026-12-25, 199 chamadas rodaram fluxos descartáveis, e 43 execuções dos
fluxos guardados deram 6 falhas, nenhuma por um bug do app: 5 porque o fluxo esperava os textos do
Android em inglês num aparelho em português (então lidas como limites do redroid) e 1 por um seed
desatualizado. O que se usa é a exploração, e o que ela aprende se perdia.

**Opções descartadas:**

- **Apagar os 22 fluxos**, como fez outro projeto: perderia a única verificação da leitura do valor no
  comprovante, do compartilhamento de outro app, dos seletores nativos e do `normalize` no Hermes.
- **Manter os 22:** cada um custa uma rodada e manutenção, e 13 só repetem testes mais baratos.
- **Uma seção na skill, no lugar das notas:** toda sessão a carregaria, mesmo sem abrir a tela.
