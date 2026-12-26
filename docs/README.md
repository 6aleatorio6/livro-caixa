# Livro-Caixa

App de celular para controlar o financeiro de uma família.

| Quero… | Leia |
|---|---|
| saber para que o app serve, e para quem | [Contexto](01-visao-geral/01-contexto.md) |
| entender uma palavra do app, como "pulada" | [Glossário](02-negocio/01-glossario.md) |
| registrar o pagamento de uma conta | [Pagamento de Conta Recorrente](03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md) |
| saber de onde vem um valor do Início | [Os números do mês](03-funcionalidades/01-principal/01-inicio.md#os-números-do-mês) |
| achar onde um dado fica no banco | [Modelo de Dados](05-arquitetura/01-sistema/02-dados.md) |
| criar um serviço que lê ou grava no Firestore | [Serviços do Firestore](05-arquitetura/09-padroes/02-dados/01-servicos.md) |
| rodar os testes | [Os comandos](05-arquitetura/09-padroes/03-testes/01-camadas.md#os-comandos) |
| publicar uma versão que muda os dados | [Migrações de Dados](05-arquitetura/02-operacao/01-migracoes-de-dados.md#a-publicação-de-uma-versão-com-migração) |
| saber por que algo foi decidido assim | [ADRs](05-arquitetura/08-adrs/index.md) |

## Sumário

### 1. Visão Geral

- [Contexto](01-visao-geral/01-contexto.md)
- [Público e Perfis](01-visao-geral/03-publico-e-perfis.md)

### 2. Negócio

- [Glossário](02-negocio/01-glossario.md)

### 3. Funcionalidades

**Principal**

- [Início](03-funcionalidades/01-principal/01-inicio.md)
- [Contas Recorrentes](03-funcionalidades/01-principal/02-contas-recorrentes.md)
- [Pagamento de Conta Recorrente](03-funcionalidades/01-principal/03-pagamento-de-conta-recorrente.md)
- [Conta Avulsa](03-funcionalidades/01-principal/04-conta-avulsa.md)
- [Comprovantes](03-funcionalidades/01-principal/05-comprovantes.md)
- [Pagamentos](03-funcionalidades/01-principal/06-pagamentos.md)
- [Detalhes do Lançamento](03-funcionalidades/01-principal/07-detalhes-do-lancamento.md)
- [Contribuição](03-funcionalidades/01-principal/08-contribuicao.md)

**Suporte**

- [Acesso](03-funcionalidades/02-suporte/01-acesso.md)
- [Tags](03-funcionalidades/02-suporte/02-tags.md)
- [Configurações](03-funcionalidades/02-suporte/03-configuracoes.md)
- [Notificações](03-funcionalidades/02-suporte/04-notificacoes.md)

### 4. Escopo Excluído

- [Visão geral do que fica de fora](04-escopo-excluido/index.md)

### 5. Arquitetura

- [Visão geral](05-arquitetura/index.md)
- Sistema
  - [Plataforma e Stack](05-arquitetura/01-sistema/01-app.md)
  - [Modelo de Dados](05-arquitetura/01-sistema/02-dados.md)
- Operação
  - [Migrações de Dados](05-arquitetura/02-operacao/01-migracoes-de-dados.md)
  - [Notificações por Push](05-arquitetura/02-operacao/02-notificacoes-por-push.md)
- [Débito Técnico](05-arquitetura/03-debito-tecnico.md)
- [ADRs](05-arquitetura/08-adrs/index.md)
- [Padrões](05-arquitetura/09-padroes/index.md)
