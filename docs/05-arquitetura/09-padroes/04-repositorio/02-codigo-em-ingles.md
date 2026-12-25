# Código em inglês

Em que idioma escrever cada coisa: **o código e as instruções da IA em inglês; o texto para pessoas
em pt-BR.** Assim o código fica no idioma das bibliotecas, e o texto, no de quem usa o app.

| Em inglês | Em pt-BR |
|---|---|
| Identificadores, do nome de variável ao valor de um *enum* | `docs/` e os READMEs |
| Nomes de arquivo (imagem também) e pasta, com os sufixos (`.store.ts`) | Comentários e JSDoc |
| Rotas de `src/app` | Rótulos, *placeholders* e `accessibilityLabel` |
| Nomes de *store* | Mensagens de erro que a pessoa lê |
| Scripts do `package.json`, variáveis de ambiente | Logs e mensagens de um `Error` comum, mesmo num teste |
| Coleções e campos do Firestore | Dados de exemplo |
| *Skills*, *rules* e todo `CLAUDE.md` | Mensagens de *commit* e nomes de *branch* |

O inglês vale para o código de todo o repositório (`apps/`, `lint/`, `scripts/`, `firebase/` e
`journeys/`) e para `.claude/`. A exceção são as pastas e páginas de `docs/`, que são documentação e
têm nome em pt-BR.

## Erro com dois textos

**A `message` de um `AppError` é para quem desenvolve, em inglês; a `userMessage`, para a pessoa, em
pt-BR.**

```ts
// apps/mobile/src/features/entries/pages/ReceiptViewerPage/utils/shareReceipt.ts
console.warn('Não deu para compartilhar o comprovante.', error);
throw new AppError('Could not share the receipt', 'Não deu para compartilhar o comprovante.');
```

## Na prática

**A regra vale também para o que já existe e para o que cita o código.**

- Ao criar ou renomear, use o nome em inglês, mesmo com um vizinho ainda em português, e corrija o
  vizinho.
- O comentário que cita um identificador usa o nome em inglês dentro da frase em pt-BR.
- Um arquivo de instrução cita pt-BR quando a citação é texto: um título de página, uma pasta de
  `docs/`, uma frase que o usuário digita.
- O exemplo de código na documentação segue a mesma regra: identificadores em inglês, comentários em
  pt-BR.
