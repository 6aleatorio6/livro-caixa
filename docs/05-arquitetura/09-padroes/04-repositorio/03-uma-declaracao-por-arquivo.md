# Uma declaração por arquivo

**Em `apps/mobile`, cada arquivo exporta uma declaração só:** uma função, classe, interface, tipo ou
*enum*. O arquivo leva o nome dela. Sem isso, os arquivos crescem por acréscimo, e o nome deixa de
dizer o que há dentro.

## O que conta

**Conta o que o arquivo exporta. A exceção é o componente: ele ganha arquivo mesmo sem ser exportado.**

| Caso | Regra |
|---|---|
| Função auxiliar, constante ou tipo que só o arquivo usa | Fica nele, sem exportar. Com um segundo uso, ganha arquivo |
| Componente, mesmo com um só uso | Arquivo e pasta próprios. O estilo dele fica junto |
| Constante de valor exportada | Não conta, e fica com o tipo derivado dela |
| Constante que guarda função (*hook*, *store*) | Conta |
| *Interface* de *props* | Fica com o componente, como `INoticeProps` |
| Outro tipo exportado | Vai para uma pasta `types/` |
| `index.ts` que só reexporta | Não conta |
| Testes e `*.d.ts` | Ficam de fora |

O `DeleteTagSection`, que só a `EditTagPage` usa, tem arquivo e pasta próprios. Já duas constantes de
valor dividem um arquivo:

```ts
// apps/mobile/src/shared/utils/file/receiptContentTypes.ts
export const RECEIPT_IMAGE_CONTENT_TYPES = [
  'image/jpeg',
  // …
];

export const RECEIPT_PDF_CONTENT_TYPE = 'application/pdf';
```

## Ao dividir

**Depois de dividir, cada nome e cada valor continuam com um dono só.**

- **Tipo e fábrica de mesmo nome:** o tipo fica no arquivo com o nome dele, e a fábrica ganha o
  prefixo, como `RealtimeService.ts` e `createRealtimeService.ts`.
- **Variável que funções de arquivos diferentes mudam:** dê a ela um objeto como dono, porque não se
  reatribui o que foi importado.

```ts
// apps/mobile/src/core/utils/storeActions/toastHideTimer.ts
export const toastHideTimer: { id: ReturnType<typeof setTimeout> | undefined } = { id: undefined };
```

Por fim, procure o caminho antigo em `docs/`: o *build* confere os links, e não um caminho citado no
texto.

## Quem confere

**O lint confere quase tudo (`scripts/lint/exports.ts`), menos o componente local:** esse fica com quem
escreve e quem revisa. O mesmo *plugin* confere o nome do arquivo e a pasta `types/`.
