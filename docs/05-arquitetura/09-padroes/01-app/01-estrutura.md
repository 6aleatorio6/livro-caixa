# Estrutura

Onde fica cada arquivo de `apps/mobile` e como ele se chama. Os caminhos daqui partem de
`apps/mobile/`, e os imports de `src/` usam o alias `@/`.

## Uma feature

**Cada domínio é uma pasta em `src/features/`.** Ela é uma das
[camadas do app](../../01-sistema/01-app.md): cada camada só importa as de baixo, e uma feature não
importa outra.

```
src/features/entries/
├── pages/
│   ├── EditEntryPage/
│   │   ├── EditEntryPage.tsx
│   │   ├── components/EditPaymentForm/      só esta tela usa
│   │   └── utils/actions/doUpdateEntry.ts   a ação assíncrona só desta tela
│   └── EntryDetailsPage/
├── components/DeleteEntryButton/            duas telas usam
├── hooks/useContributionForm/
└── utils/actions/doDeleteEntry.ts           a ação do botão que duas telas usam
```

## Onde ponho este arquivo?

**A peça fica o mais perto possível de quem a usa**, e a pasta só nasce com o primeiro arquivo. O
diagrama a seguir vale para componentes, *hooks* e funções.

```mermaid
flowchart TD
  accTitle: Onde fica um arquivo novo
  firebase("É uma operação do Firebase?") -->|"sim"| servico["shared/services"]
  firebase -->|"não"| tela("Só uma tela usa?")
  tela -->|"sim"| pagina["pages/NomeDaPage"]
  tela -->|"não"| feature("Só uma feature usa?")
  feature -->|"sim"| dominio["features/nome"]
  feature -->|"não"| comum["shared"]
```

| Destino | Exemplo em `src/` |
|---|---|
| `shared/services` | `shared/services/tag/`, um arquivo por operação |
| `pages/NomeDaPage` | `features/settings/pages/ChangeNamePage/components/ChangeNameForm/` |
| `features/nome` | `features/tags/components/TagForm/` |
| `shared` | `shared/components/OneOffBillForm/`, usado por `entries` e `payments` |

**Quando aparece o segundo uso, a peça sobe um nível no mesmo *commit*.**

## Rotas

**Um arquivo de `src/app/` só reexporta a página**, e é o único lugar com `export default`:

```ts
// apps/mobile/src/app/allowed-emails.tsx
export { AllowedEmailsPage as default } from '@/features/allowedEmails/pages/AllowedEmailsPage/AllowedEmailsPage';
```

Os nomes são os do expo-router (`_layout.tsx`, `[id]`, `(tabs)`). O `_layout.tsx` e os `+*` não são
só reexportação, e o *layout* da raiz decide quem vê cada tela.

## Telas que dividem um layout

**Se só algumas telas de uma feature dividem um layout, elas vão para um grupo `(NomeDoGrupo)/`
dentro de `pages/`.** Nenhuma feature tem um hoje.

- O grupo guarda o layout, as páginas filhas, direto nele, e o que só elas usam, ao lado do layout.
- O layout se chama `*Layout`, nunca `*Page`, e renderiza o `<Stack />` ou o `<Slot />`.
- Só há grupo quando sobra tela fora dele, e só há layout quando ele é dividido.
- O expo-router não vê esses parênteses: o `_layout.tsx` da rota em `src/app` reexporta o layout.
  Já um `(grupo)` de `src/app` é do expo-router, como o `(tabs)`, e cruza features.

## `shared` e `core`

**Em `shared/` fica o que mais de uma feature usa, e em `core/`, a base do app.**

| Pasta | O que guarda |
|---|---|
| `shared/components/` | Componentes que mais de uma feature usa; os campos, em `inputs/` |
| `shared/hooks/` | Cada *hook* na sua pasta |
| `shared/services/` | `firebase/` (as instâncias) e uma pasta por domínio, com a leitura em tempo real em `query/` |
| `shared/utils/` | Fábricas e funções puras, por assunto, e em `actions/` as ações de mais de uma feature |
| `shared/types/` e `shared/constants/` | Tipos e constantes de mais de uma feature; os de uma só, nas mesmas pastas dela, e os tipos de `core`, em `core/types/` |
| `shared/exceptions/` | `AppError` |
| `core/` | Na raiz, o que roda ao abrir o app, como o `AppContainer` e as mensagens do Yup; em `theme/`, os temas |
| `core/components/` | O que o `AppContainer` monta uma vez, como o aviso e o carregamento |
| `core/store/` | As *stores* do aviso, do carregamento e do pé da tela, que só `core` e os testes importam; mudam por `core/utils/storeActions/` |
| `shared/store/` | As demais *stores* |

## Módulo nativo local

**Um módulo Expo local fica em `modules/<nome>/`, fora de `src/`**, com o
`expo-module.config.json` e o Kotlin em `android/`. O *autolinking* o acha sem instalação.

A ponte em TypeScript fica em `src/shared/utils/<grupo>/` e usa `requireOptionalNativeModule`, para
um binário anterior ao módulo continuar rodando, como em
`src/shared/utils/file/recognizeReceiptText.ts`. Módulo novo ou alterado pede um `pnpm android`.

## Nomes

**O arquivo leva o nome do que exporta, sem hífen**, e exporta
[uma declaração só](../04-repositorio/03-uma-declaracao-por-arquivo.md). A pasta de um componente ou
de uma página leva o nome dele, a de um grupo de *layout* é `(PascalCase)`, e as outras, *camelCase*.
Os nomes fora da tabela estão em [Código que se explica](../04-repositorio/04-codigo-que-se-explica.md).

| Nome | Para quê |
|---|---|
| `useX` | *Hook* |
| `doX` | Ação assíncrona |
| `xService` | Operação no Firebase |
| `xQueryService` | Leitura em tempo real |
| `x.store.ts` | *Store* |
| `IX` | Interface ou tipo; o arquivo vai sem o `I` (`RealtimeState.ts`) |
| `TX` | Parâmetro genérico |

## Quem confere

**O lint confere camadas, pacotes por pasta, nomes e lugar dos arquivos**
(`apps/mobile/oxlint.config.mts` e `scripts/lint/`). Fica com quem escreve e revisa o que ele não vê: o nível
da peça, o nome da pasta de um componente e o grupo de *layout*.
