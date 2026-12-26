# Padrões

Como o código e a documentação são escritos hoje. O porquê das escolhas grandes está nos
[ADRs](../08-adrs/index.md).

## App

| Página | Quando ler |
|---|---|
| [Estrutura](01-app/01-estrutura.md) | Antes de criar ou mover um arquivo, uma tela ou uma feature |
| [Componentes e tema](01-app/02-componentes-e-tema.md) | Antes de criar, mudar ou estilizar um componente ou uma tela |
| [Formulários](01-app/03-formularios.md) | Antes de criar ou mudar um formulário, um campo ou uma validação |
| [Ações e avisos](01-app/04-acoes-e-avisos.md) | Antes de chamar um serviço de uma tela ou de avisar a pessoa |
| [Navegação protegida](01-app/05-navegacao-protegida.md) | Antes de criar uma tela ou mudar quem a vê |

## Dados

| Página | Quando ler |
|---|---|
| [Serviços do Firestore](02-dados/01-servicos.md) | Antes de ler, gravar ou escutar o Firestore |
| [Regras de segurança](02-dados/02-regras-de-seguranca.md) | Antes de mudar quem lê ou grava um documento |

## Testes

| Página | Quando ler |
|---|---|
| [Em que camada testar](03-testes/01-camadas.md) | Antes de escolher onde um comportamento é testado |
| [Escrevendo um teste](03-testes/02-escrevendo-um-teste.md) | Antes de escrever ou mudar um teste |
| [O teste de contrato](03-testes/03-contrato.md) | Antes de criar um cenário ou mudar um serviço |
| [Jornadas de Teste](03-testes/04-jornadas.md) | Antes de usar o app no emulador ou mudar uma jornada |

## Repositório

| Página | Quando ler |
|---|---|
| [Commits](04-repositorio/01-commits.md) | Antes de fazer um *commit* |
| [Código em inglês](04-repositorio/02-codigo-em-ingles.md) | Na dúvida sobre o idioma de um nome ou de um texto |
| [Uma declaração por arquivo](04-repositorio/03-uma-declaracao-por-arquivo.md) | Antes de criar ou dividir um arquivo do app |
| [Código que se explica](04-repositorio/04-codigo-que-se-explica.md) | Antes de nomear, comentar ou extrair uma função |
| [Documentação](04-repositorio/05-documentacao.md) | Antes de escrever uma página, um ADR ou uma *skill* |
| [TypeScript](04-repositorio/06-typescript.md) | Antes de criar um script ou uma configuração |
