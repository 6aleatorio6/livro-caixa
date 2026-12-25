# Arquitetura

O app Android roda nos celulares da família e fala direto com o Firebase: não há servidor nosso.
Por isso o celular que registra um lançamento é o mesmo que envia a notificação aos outros.

O diagrama a seguir mostra por onde passa um lançamento até chegar aos outros celulares.

```mermaid
flowchart TD
  accTitle: Partes do sistema e como elas se falam
  subgraph familia["Celulares da família (app Android)"]
    autor(["Quem registra o lançamento"])
    outros(["Outros membros"])
  end
  auth["Firebase Auth"]
  banco[("Firestore")]
  expo["Serviço de push do Expo"]
  fcm["Firebase Cloud Messaging"]
  autor -->|"entra com o Google"| auth
  autor -->|"grava lançamento e comprovante"| banco
  banco -->|"atualiza em tempo real"| outros
  autor -->|"envia a notificação"| expo
  expo -->|"repassa"| fcm
  fcm -->|"notifica"| outros
```

Todo membro entra com o Google e lê o Firestore em tempo real, onde ficam também os comprovantes e o
endereço de push de cada celular. A notificação sai pelo serviço de push do Expo, que a repassa ao
Firebase Cloud Messaging. Já o lembrete de vencimento é agendado no próprio celular.

| Quero saber… | Leia |
|---|---|
| com que o app é feito, e o que ficou de fora | [Plataforma e Stack](01-sistema/01-app.md) |
| como os dados são guardados | [Modelo de Dados](01-sistema/02-dados.md) |
| como os dados mudam de formato entre versões | [Migrações de Dados](02-operacao/01-migracoes-de-dados.md) |
| o que o app avisa e quando | [Notificações](../03-funcionalidades/02-suporte/04-notificacoes.md) |
| como preparar o envio das notificações | [Notificações por Push](02-operacao/02-notificacoes-por-push.md) |
| o que está mais complicado do que precisa | [Débito Técnico](03-debito-tecnico.md) |
| por que uma escolha foi feita | [ADRs](08-adrs/index.md) |
| como o código é escrito | [Padrões](09-padroes/index.md) |
| onde escrever cada coisa | [Documentação](09-padroes/04-repositorio/05-documentacao.md) |
| em que camada testar um comportamento | [Em que camada testar](09-padroes/03-testes/01-camadas.md) |
| como escrever um teste | [Escrevendo um teste](09-padroes/03-testes/02-escrevendo-um-teste.md) |
| como um mock de página é conferido | [O teste de contrato](09-padroes/03-testes/03-contrato.md) |
| como testar o app no emulador | [Jornadas de Teste](09-padroes/03-testes/04-jornadas.md) |
