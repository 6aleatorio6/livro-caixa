# Livro-Caixa

App de celular para controlar o financeiro de uma família.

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
  - [ADR-0001 — Só Android, instalado por APK](05-arquitetura/08-adrs/ADR-0001-so-android-por-apk.md)
  - [ADR-0002 — O tema fica no Unistyles](05-arquitetura/08-adrs/ADR-0002-tema-no-unistyles.md)
  - [ADR-0003 — Componentes próprios e ícones do Lucide](05-arquitetura/08-adrs/ADR-0003-componentes-proprios-e-lucide.md)
  - [ADR-0004 — O mock de página vem do contrato](05-arquitetura/08-adrs/ADR-0004-mock-conferido-por-contrato.md)
  - [ADR-0005 — Comprovantes no Firestore](05-arquitetura/08-adrs/ADR-0005-comprovante-no-firestore.md)
  - [ADR-0006 — O PDF é guardado como PDF e abre no app](05-arquitetura/08-adrs/ADR-0006-pdf-guardado-como-pdf.md)
  - [ADR-0007 — O valor do comprovante é lido no celular](05-arquitetura/08-adrs/ADR-0007-valor-lido-no-celular.md)
  - [ADR-0008 — O bloqueio por biometria é um `Modal`](05-arquitetura/08-adrs/ADR-0008-bloqueio-biometrico-em-modal.md)
  - [ADR-0009 — O Oxlint confere a estrutura do app](05-arquitetura/08-adrs/ADR-0009-oxlint-confere-a-estrutura.md)
  - [ADR-0010 — Os dados mudam por migrações](05-arquitetura/08-adrs/ADR-0010-migracoes-de-dados.md)
  - [ADR-0011 — O mês atrasado tem coleção própria](05-arquitetura/08-adrs/ADR-0011-mes-atrasado-em-colecao-propria.md)
  - [ADR-0012 — A notificação sai do celular](05-arquitetura/08-adrs/ADR-0012-notificacao-sai-do-celular.md)
  - [ADR-0013 — A jornada explora o app](05-arquitetura/08-adrs/ADR-0013-jornada-explora.md)
  - [ADR-0014 — A folha de detalhes é uma rota modal](05-arquitetura/08-adrs/ADR-0014-detalhes-em-rota-modal.md)
  - [ADR-0015 — Um dono para cada fato](05-arquitetura/08-adrs/ADR-0015-um-dono-para-cada-fato.md)
  - [ADR-0016 — O banco é mostrado por documentos de exemplo](05-arquitetura/08-adrs/ADR-0016-o-banco-mostrado-por-documentos.md)
- [Padrões](05-arquitetura/09-padroes/index.md)
  - [App](05-arquitetura/09-padroes/01-app/index.md)
    - [Estrutura](05-arquitetura/09-padroes/01-app/01-estrutura.md)
    - [Componentes e tema](05-arquitetura/09-padroes/01-app/02-componentes-e-tema.md)
    - [Formulários](05-arquitetura/09-padroes/01-app/03-formularios.md)
    - [Ações e avisos](05-arquitetura/09-padroes/01-app/04-acoes-e-avisos.md)
    - [Navegação protegida](05-arquitetura/09-padroes/01-app/05-navegacao-protegida.md)
  - [Dados](05-arquitetura/09-padroes/02-dados/index.md)
    - [Serviços do Firestore](05-arquitetura/09-padroes/02-dados/01-servicos.md)
    - [Regras de segurança](05-arquitetura/09-padroes/02-dados/02-regras-de-seguranca.md)
  - [Testes](05-arquitetura/09-padroes/03-testes/index.md)
    - [Em que camada testar](05-arquitetura/09-padroes/03-testes/01-camadas.md)
    - [Escrevendo um teste](05-arquitetura/09-padroes/03-testes/02-escrevendo-um-teste.md)
    - [O teste de contrato](05-arquitetura/09-padroes/03-testes/03-contrato.md)
    - [Jornadas de Teste](05-arquitetura/09-padroes/03-testes/04-jornadas.md)
  - [Repositório](05-arquitetura/09-padroes/04-repositorio/index.md)
    - [Commits](05-arquitetura/09-padroes/04-repositorio/01-commits.md)
    - [Código em inglês](05-arquitetura/09-padroes/04-repositorio/02-codigo-em-ingles.md)
    - [Uma declaração por arquivo](05-arquitetura/09-padroes/04-repositorio/03-uma-declaracao-por-arquivo.md)
    - [Código que se explica](05-arquitetura/09-padroes/04-repositorio/04-codigo-que-se-explica.md)
    - [Documentação](05-arquitetura/09-padroes/04-repositorio/05-documentacao.md)
