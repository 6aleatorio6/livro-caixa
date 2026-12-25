# Notificações

O app avisa a família pelo Android de um lançamento que outra pessoa registrou e de uma conta que vence
amanhã. Vale para todo membro: o celular se cadastra sozinho quando a pessoa abre o app depois de
liberada, e ela só age no pedido de permissão e nos ajustes do Android.

O diagrama a seguir mostra de onde vem cada notificação: só a do lançamento sai de outro celular.

```mermaid
flowchart TD
  accTitle: Quem envia e quem recebe cada notificação
  subgraph lembrete["Conta que vence amanhã"]
    celular["O celular de cada membro"] -->|"lembra na véspera"| dono(["O próprio membro"])
  end
  subgraph aviso["Lançamento registrado"]
    autor(["Quem registra"]) -->|"avisa na hora"| outros(["Os outros membros"])
  end
```

Por que o envio sai do próprio celular, sem servidor, interruptor no app nem versão própria na tela de
bloqueio: [ADR-0012](../../05-arquitetura/08-adrs/ADR-0012-notificacao-sai-do-celular.md). O que
preparar para o envio está em
[Notificações por Push](../../05-arquitetura/02-operacao/02-notificacoes-por-push.md).

## O que cada notificação diz

| Acontecimento | Título | Texto |
|---|---|---|
| Pagamento de conta, do mês ou atrasada | Bruno pagou a Água | Novembro · R$ 98,00 |
| Conta avulsa | Bruno registrou uma conta avulsa | Farmácia · R$ 54,90 |
| Contribuição | Bruno contribuiu na Internet | Novembro · R$ 40,00 |
| Conta que vence amanhã | Internet vence amanhã | R$ 119,90, ainda a pagar |

## Critérios de aceite

### Permissão e canais

- [ ] Na primeira abertura com a pessoa liberada, num app recém-instalado, o Android pede a permissão de
      notificações.
- [ ] Quem recusa vê o pedido de novo na abertura seguinte. Depois da segunda recusa, o Android não o
      mostra mais, e o app não insiste.
- [ ] O app cria os canais Lançamentos e Vencimentos antes de pedir a permissão.
- [ ] Os dois canais têm importância padrão: a notificação aparece e toca o som padrão, sem interromper
      com um alerta na tela.
- [ ] Com a permissão recusada, ou as notificações desligadas nos ajustes, o celular não as recebe, e o app
      segue sem diferença. Sem a permissão, o celular nem é cadastrado.

### Cadastro do celular

O serviço de push dá um endereço a cada celular, e é por ele que o app sabe para quais avisar.

- [ ] Com a permissão dada, o endereço do celular é guardado no banco, com a conta de quem entrou.
- [ ] O cadastro é refeito a cada abertura do app e dura enquanto a pessoa não sair da conta.

| Situação | O que acontece |
|---|---|
| O serviço de push troca o endereço com o app aberto | O app grava o novo na hora, e o antigo para de receber |
| Outra pessoa entra no mesmo celular | O endereço passa a ser dela |
| O cadastro falha, sem internet por exemplo | O app não mostra aviso nem trava, e tenta de novo na próxima abertura |

### Sair da conta

O botão de sair está em [Acesso](01-acesso.md#sair).

- [ ] O endereço do celular é apagado do banco antes de a sessão acabar.
- [ ] Os lembretes agendados no celular são cancelados: quem saiu não vê mais as contas da família.
- [ ] Sair num celular não mexe no cadastro dos outros celulares da mesma pessoa.

| Situação | O que acontece |
|---|---|
| Apagar o endereço falha | A pessoa sai do mesmo jeito |
| Sem internet | A saída espera até 3 segundos para apagar o endereço, e outros 3 se antes tiver de pedi-lo de novo, e segue. O endereço fica no banco até outra pessoa entrar no celular |
| Sem a permissão dada | Não há endereço a apagar, e a saída segue direto |

### Lançamento registrado

- [ ] Ao pagar uma conta, do mês ou atrasada, ou registrar uma conta avulsa ou uma contribuição, os outros
      membros recebem a notificação no canal Lançamentos, uma por celular cadastrado.
- [ ] Quem registrou não recebe a própria notificação.
- [ ] Quem saiu da lista de e-mails permitidos não a recebe, mesmo com o celular ainda no cadastro.
- [ ] O título traz o primeiro nome de quem registrou.
- [ ] O mês do texto começa em maiúscula. No pagamento atrasado, é o mês atrasado que ele pagou; na
      contribuição, o mês do lançamento que a recebeu.
- [ ] Tocar na notificação abre os detalhes do lançamento. A de uma contribuição abre os do lançamento
      que recebeu a contribuição, porque os da contribuição só abrem por Pagamentos.
- [ ] A notificação sai depois que o lançamento é gravado, sem atrasar a tela: o carregamento e o aviso
      de sucesso não esperam por ela.
- [ ] Alterar ou excluir um lançamento não envia notificação.

| Situação | O que acontece |
|---|---|
| Toque com o app fechado, ou com a sessão ainda carregando | O lançamento só abre depois que a pessoa é liberada. Até lá, vale o que o app mostra a quem não está |
| O envio falha, sem internet por exemplo | O lançamento fica registrado, e a tela mostra só o aviso de sucesso |
| O lançamento falha ao gravar | Nenhuma notificação sai |

### Conta que vence amanhã

Cada celular lembra sozinho: o lembrete é agendado nele mesmo e não depende de outra pessoa nem de
internet na hora. O diagrama a seguir mostra, em cada celular, o que acontece com o lembrete quando a
conta é paga.

```mermaid
flowchart TD
  accTitle: O que acontece com o lembrete quando a conta é paga
  paga(["A conta é paga"]) --> aberto("O app está aberto neste celular?")
  aberto -->|"sim"| some["O lembrete some"]
  aberto -->|"não"| chegou("Chega a mensagem silenciosa?")
  chegou -->|"sim"| some
  chegou -->|"não"| lembra["Pode lembrar da conta já paga"]
  lembra -->|"o app abre"| some
```

- [ ] Uma conta a pagar é lembrada às 9h da véspera do vencimento, no canal Vencimentos.
- [ ] Uma conta do dia 31 num mês de 30 dias vence no dia 30 e é lembrada no dia 29.
- [ ] Uma conta do dia 1 do mês seguinte é lembrada no último dia do mês atual.
- [ ] O valor é o que falta pagar: o previsto do mês menos as contribuições que ele já recebeu.
- [ ] O app agenda os lembretes do mês atual e do seguinte.
- [ ] Com o app aberto, a agenda é refeita sempre que as contas ou os lançamentos desses dois meses mudam:
      pagar, excluir um pagamento ou adicionar, alterar ou excluir uma conta muda os lembretes.
- [ ] Ao pagar uma conta do mês, o lembrete dela é cancelado nos celulares dos outros membros, mesmo com o
      app fechado, por uma mensagem silenciosa, que não aparece como notificação.
- [ ] Tocar no lembrete abre o app na tela inicial.

| Situação | O que acontece |
|---|---|
| Conta paga no mês, conta que começa depois do vencimento ou hora do lembrete já passada | Não há lembrete |
| Conta atrasada | Não há lembrete: ela já venceu |
| Leituras ainda carregando ou com erro | Os lembretes agendados não mudam |
| O Android não garante a hora exata | O lembrete pode chegar com alguns minutos de atraso |
| App fechado e sem a mensagem silenciosa: ela não chegou, foi uma contribuição que completou a conta, ou é outro celular de quem pagou (ela vai só aos outros membros) | O lembrete pode avisar uma vez da conta já paga, até o app abrir e refazer a agenda |
| App fechado quando um pagamento é excluído | Pode faltar o lembrete da conta que voltou a aparecer como a pagar, até o app abrir e refazer a agenda |

### Os ajustes do Android

- [ ] Em [Configurações](03-configuracoes.md), a linha Notificações abre os ajustes do Android para o app,
      na tela de notificações, onde a pessoa liga e desliga as notificações, todas ou um canal só, e muda
      o som de cada canal.
- [ ] A notificação traz o texto completo também na tela de bloqueio. Quem quer privacidade o esconde nessa
      tela pelo ajuste "Notificações sensíveis" do Android.
- [ ] O app não tem interruptor próprio nem guarda essa opção: quem desligou ou recusou a permissão a
      religa ali.
- [ ] Quem liga as notificações nos ajustes e volta ao app fica cadastrado, sem precisar fechá-lo.
- [ ] Quem as deixa desligadas não vê o pedido de permissão a cada volta.
