# Plataforma e Stack

Com que o app é feito hoje. O porquê das escolhas maiores está nos
[ADRs](../08-adrs/index.md), e o código, em `apps/mobile`.

## Camadas do app

O `apps/mobile/src` tem quatro camadas. Cada seta do diagrama a seguir é um "pode importar".

```mermaid
flowchart TD
  accTitle: Quem pode importar quem nas camadas do app
  app["app: rotas e guards"]
  features["features: uma pasta por funcionalidade"]
  shared["shared: o que várias features usam"]
  core["core: a base do app"]
  app --> features
  app --> shared
  app --> core
  features --> shared
  features --> core
  shared --> core
```

Uma feature não importa outra. O lint confere essas fronteiras
(`apps/mobile/oxlint.config.mts`).

## Peças

| Peça | Escolha | Por quê |
|---|---|---|
| Plataforma | Só Android, por APK | [ADR-0001](../08-adrs/ADR-0001-so-android-por-apk.md) |
| App | Expo SDK 58, React Native 0.88, TypeScript, expo-router e React Compiler | É o template padrão do SDK |
| Estilo | Unistyles 3 | [ADR-0002](../08-adrs/ADR-0002-tema-no-unistyles.md) |
| Componentes e ícones | Próprios; `lucide-react-native` | [ADR-0003](../08-adrs/ADR-0003-componentes-proprios-e-lucide.md) |
| Back-end | Firebase, pela API modular do React Native Firebase 27, com [login pelo Google](../../03-funcionalidades/02-suporte/01-acesso.md) | Sem servidor nosso |
| Dinheiro | Centavos, inteiros; só a tela mostra reais | Com decimais, 0,1 + 0,2 dá 0,30000000000000004 |
| Comprovantes | No Firestore | [ADR-0005](../08-adrs/ADR-0005-comprovante-no-firestore.md) |
| Compressão de imagem | `expo-image-manipulator` | É do próprio Expo |
| PDF | `react-native-pdf` | [ADR-0006](../08-adrs/ADR-0006-pdf-guardado-como-pdf.md) |
| Valor do comprovante | ML Kit, no celular | [ADR-0007](../08-adrs/ADR-0007-valor-lido-no-celular.md) |
| Formulários | react-hook-form e Yup | [Formulários](../09-padroes/01-app/03-formularios.md) |
| Estado global | Zustand | Guarda o que várias telas usam: aviso, carregamento, bloqueios e o comprovante recebido |
| Detalhes do lançamento | Rota em modal transparente | [ADR-0014](../08-adrs/ADR-0014-detalhes-em-rota-modal.md) |
| Biometria | `expo-local-authentication`, com o bloqueio num `Modal` | [ADR-0008](../08-adrs/ADR-0008-bloqueio-biometrico-em-modal.md) |
| [Notificações](../../03-funcionalidades/02-suporte/04-notificacoes.md) | `expo-notifications` e o push do Expo, sem servidor | [ADR-0012](../08-adrs/ADR-0012-notificacao-sai-do-celular.md) |
| Gráfico do Início | `react-native-svg`, desenhado no app | Já estava no app: sem pacote nativo novo |
| Calendário | `@react-native-community/datetimepicker` | O do Android: conhecido, em português e acessível |
| Seletor de arquivos | `expo-document-picker` | É do próprio Expo |
| Receber e enviar arquivos | `expo-sharing` (receber ainda é experimental no SDK 58) | É atualizado junto com o SDK |
| Teclado | `react-native-keyboard-controller` | Deixa o campo com foco acima do teclado |
| [Testes de página](../09-padroes/03-testes/02-escrevendo-um-teste.md#testes-de-página) | Mocks conferidos por [testes de contrato](../09-padroes/03-testes/03-contrato.md) | [ADR-0004](../08-adrs/ADR-0004-mock-conferido-por-contrato.md) |
| [Jornadas](../09-padroes/03-testes/04-jornadas.md) | Maestro, no emulador Android | [ADR-0013](../08-adrs/ADR-0013-jornada-explora.md) |

O projeto nasceu do template do SDK 58. A estrutura, as fábricas e os componentes base partem de um
app anterior da casa, reescritos no padrão atual de cada biblioteca.
As regras de segurança do Firestore ficam em `firebase/`.

## Bibliotecas que perderam

| Para | Perdeu | Por quê |
|---|---|---|
| Gráfico do Início | `react-native-gifted-charts` | Pede um pacote nativo de gradiente; o anel não segue o tema nem tem pontas redondas |
| Gráfico do Início | `victory-native` | Traz o Skia, com vários MB, para um anel e algumas barras |
| Gráfico do Início | `react-native-chart-kit` | É a que menos deixa ajustar o estilo |
| Calendário | Um próprio | Refaria em JavaScript o que o Android já entrega |
| Seletor de arquivos | `@react-native-documents/picker` | Não acompanha o SDK |
| Teclado | `KeyboardAvoidingView` e `ScrollView` | No edge-to-edge, o campo fica atrás do teclado |
| Zoom do comprovante | Um escrito à mão, com `react-native-gesture-handler` e Reanimated | Saiu a pedido: na largura da tela, o print longo lê melhor. O `maximumZoomScale` do `ScrollView` é só do iOS, e as bibliotecas de zoom estavam paradas ou não testadas |
| Receber e enviar arquivos | `expo-share-intent` | É da comunidade, sem versão confirmada para o SDK 58 |

## Chave do APK

O APK de release é assinado com uma chave própria, fora do Git, com a senha no `.env` do app. A
impressão SHA-1 dela está cadastrada no app Android do Firebase, para o login pelo Google.
