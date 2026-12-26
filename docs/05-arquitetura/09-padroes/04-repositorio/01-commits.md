# Commits

Como escrever a mensagem, o que entra em cada *commit* e o que o `pre-commit` confere. Vale para
quem faz *commit* neste repositório, pessoa ou IA.

## Mensagem

**Conventional Commits em pt-BR.** Nenhum *hook* confere a mensagem: seguir é com quem escreve.

```
<tipo>(<escopo>): <assunto>

<corpo, se houver>
```

**O assunto diz uma coisa só: o que muda para quem usa o código.** Começa em minúscula, sem ponto
final, com até uns 72 caracteres. Se precisa de um "e", nomeie o conjunto ou divida o *commit*.

| Tipo | Para |
|---|---|
| `feat` | Comportamento novo, que o usuário ou quem consome vê |
| `fix` | Comportamento que estava errado |
| `refactor` | O mesmo comportamento, outro código |
| `test` | Só testes |
| `docs` | Conteúdo de `docs/` que nenhuma mudança de código traz |
| `build` | *Workspace* do pnpm, *lockfile*, scripts que constroem ou copiam o código |
| `chore` | Ferramental: scripts do `package.json`, `.gitignore`, *skills*, configuração |

**O escopo é o app ou a pasta cujo código muda:** `mobile`, `docusaurus`, `journeys` ou `admin`.
Sem escopo quando muda o código de mais de um, ou de nenhum. O que acompanha o código não conta: um
`refactor(mobile)` que atualiza um ADR continua `(mobile)`.

## Corpo

**Só o que o diff não mostra: o porquê ou a restrição, em uma a três frases.** Se quem lê o diff já
sabe, corte.

| Tipo | O que o corpo diz |
|---|---|
| `feat` | A decisão ou a restrição de fora. Sem isso, não há corpo |
| `fix` | O efeito do problema e a correção, em até duas frases |
| `refactor` | O que o tornou necessário, em uma frase |
| `test`, `docs` | Nada, salvo estado que surpreende, como um teste que entra falhando |

Ficam fora os arquivos e componentes que mudaram, o que veio junto, a lista e a contagem de testes e
a regra de negócio que a página da funcionalidade já explica.

```
feat(docusaurus): o wait-for-compile recebe a porta do servidor

Sem a porta, ele podia responder pelo portal de outro checkout.
```

```
refactor(mobile): a lista de e-mails usa o mapeamento compartilhado dos itens

O serviço dos tokens de push passou a montar os mesmos itens; um mapeamento só evita duas cópias do formato.
```

## O que entra no commit

**Uma mudança por *commit*, inteira:** o código de cada pasta, os testes e a documentação que ela
muda, seja o ADR, a página de padrão ou a da funcionalidade.

**O tamanho está certo quando a mudança cabe numa frase** e reverter o *commit* desfaz só ela, sem
quebrar o resto.

| Sinal | Exemplo | O que fazer |
|---|---|---|
| Grande demais | A mensagem vira uma lista com "e"; uma correção junto de um *refactor* sem relação | Dividir |
| Fino demais | A rota sem a tela que a chama; a convenção sem a página que a diz | Juntar |

**O alvo são poucas centenas de linhas escritas à mão.** Uma funcionalidade maior é cortada em
entregas que funcionam sozinhas:

- **Em geral, a leitura e depois a escrita:** "o Início mostra as contas atrasadas e as puladas" e,
  em seguida, "pagar e pular uma conta atrasada, com o Desfazer".
- **Os arquivos da leitura já são os finais,** sem a parte da escrita: o segundo diff mostra só o que
  ela acrescenta.
- **O corte é decidido no planejamento,** com uma seção do plano por *commit*.

## O que o pre-commit faz

**Um erro no *hook* recusa o *commit*.** O `pnpm install` o liga (`.githooks/pre-commit`).

Em todo *commit*, ele recusa o arquivo novo em JavaScript ([TypeScript](06-typescript.md)) e o segredo que o
gitleaks acha; sem o gitleaks instalado, só avisa. O resto só roda quando o *commit* mexe em
`apps/mobile` ou em `journeys`:

| Passo | `apps/mobile` | `journeys` |
|---|---|---|
| Formatação (oxfmt) | Formata os arquivos JS e TS do *commit*, e a mudança entra nele | Não tem |
| Lint (Oxlint) | Os mesmos arquivos | Os arquivos JS e TS do *commit* |
| React Compiler | Recusa a função que ele pula nesses arquivos (no `src/` inteiro: `pnpm mobile compiler:check`) | Não tem |
| Tipos | O app inteiro, como está no índice | A pasta inteira, como está **no disco** |

- O aviso do Oxlint não recusa nem aparece no *commit*: só no `pnpm mobile lint` e no
  `pnpm lint:journeys`.
- O erro de tipo pode estar num arquivo fora do *commit*, como o chamador de uma assinatura que
  mudou. Corrija e adicione esse arquivo também.
- Em `journeys`, um `.ts` de outra sessão, ainda fora do índice, pode recusar o seu *commit*.
- Um *commit* que só apaga arquivos dessas pastas também tem os tipos conferidos, e o de merge, os do
  app.
- Uma rota nova do expo-router só passa depois que o Metro reescreve `.expo/types/router.d.ts`.
- Sem `node_modules`, o *commit* passa com um aviso e sem conferência.
- O *commit* precisa do Node que o `engines` do `package.json` pede.

**Nunca use `git commit --no-verify`.** O que passa por fora só aparece na revisão da *branch*, que
roda o `typecheck` e o `lint` no app inteiro. O *hook* também pode deixar passar um erro de tipo do app:

- num *rebase*, ele não confere os tipos;
- fora dele, usa o TypeScript 7, e o `typecheck`, o 6.0.
