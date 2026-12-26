# Em que camada testar

**Cada comportamento é testado na camada mais barata que o prova.**

O diagrama a seguir leva um comportamento à camada que o prova, ou à jornada.

```mermaid
flowchart TD
  accTitle: Em que camada testar um comportamento
  device("Só o aparelho prova?")
  device -->|"sim"| journey["Jornada"]
  device -->|"não"| code("O código decide sem uma tela?")
  code -->|"sim"| unit["Unidade"]
  code -->|"não"| screen("A pessoa vê ou faz numa tela?")
  screen -->|"sim"| page["Página"]
  screen -->|"não"| service("Um serviço do app lê ou grava?")
  service -->|"sim"| contract["Contrato"]
  service -->|"não"| rules["Regras de segurança"]
```

## As camadas

**As camadas vão da mais barata para a mais cara.**

| Camada | O que prova | Exemplo |
|---|---|---|
| Unidade | Uma função, um *hook* ou um componente | O `accessStatusFor` escolhe entre login, aguardando permissão e o app |
| [Página](02-escrevendo-um-teste.md#testes-de-página) | O que a pessoa vê e o que o toque chama | Quem está fora da lista vê o próprio e-mail, e "Sair" chama a saída |
| [Contrato](03-contrato.md) | O que o serviço real lê e grava, com as regras de segurança | Tirar o e-mail da lista faz o serviço entregar `null` |
| [Regras de segurança](../02-dados/02-regras-de-seguranca.md#como-se-testa) | O que nenhum serviço faz, mas quem tem uma conta poderia tentar pelo SDK | Um membro gravando na lista de e-mails |

## Jornadas

**A [jornada](04-jornadas.md) não é uma camada: é quem desenvolve testando o app à mão, e não
substitui um teste mais barato.** Fica com ela o que só o aparelho roda, como o calendário do Android.

- **Um bug que ela acha** vira primeiro um teste que falha, na camada mais barata que o reproduz, e
  só depois é corrigido.
- **Uma verificação dela sem teste mais barato,** que não precise do aparelho, é um teste que falta.

## Os comandos

**O contrato roda a cada mudança num serviço ou num cenário.** O que roda quando muda uma regra está em
[Regras de segurança](../02-dados/02-regras-de-seguranca.md#como-se-testa).

| Teste | Comando |
|---|---|
| Unidade e página | `pnpm test:mobile`, ou, com o caminho de um arquivo no fim, só ele |
| Contrato | `pnpm test:contract` |
| Regras de segurança | `pnpm test:rules` |
| [Migrações de dados](../../02-operacao/01-migracoes-de-dados.md#os-testes) | `pnpm test:migrations` |
| Comandos do Firebase, como a publicação das regras | `pnpm test:admin`, contra um servidor falso |
| Jornadas | `pnpm journeys:test`, com [a pilha de pé](04-jornadas.md#o-fluxo-de-uma-jornada) |

Contrato, regras e migrações não rodam ao mesmo tempo: cada um sobe os próprios emuladores, nas mesmas
portas (`apps/admin/firebase.test.json`).

## O que nenhum teste automatizado garante

**Três coisas escapam de todos os testes,** da mais grave para a mais leve:

- **O índice composto.** O emulador
  [roda qualquer consulta válida](https://docs.cloud.google.com/firestore/docs/emulator), e o Firestore
  de verdade recusa a que combina filtro e ordem sem o índice declarado. Por isso ele
  [entra junto com a consulta](../02-dados/01-servicos.md#como-gravar).
  *Alta: a tela fica sem dados no celular da família, e nenhum teste falha antes.*
- **O SDK nativo.** O contrato roda o SDK JavaScript, que
  [difere do celular](03-contrato.md#o-que-difere-do-celular).
  *Média: é o que as jornadas exploram.*
- **O login pelo Google de verdade.** O emulador aceita uma conta inventada, e o seletor de contas e o
  token do Google só uma pessoa confere.
  *Baixa: só muda quando a biblioteca de login do Google muda.*
