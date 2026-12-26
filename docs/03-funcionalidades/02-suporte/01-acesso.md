# Acesso

Só entra no app quem faz login com o Google e tem o e-mail na lista de e-mails permitidos. O admin
mantém essa lista, e cada membro da família cuida do próprio nome.

Ao abrir o app, a pessoa passa pelas perguntas do diagrama a seguir, nesta ordem, e para na primeira
tela que a barrar.

```mermaid
flowchart TD
  accTitle: O que a pessoa vê ao abrir o app
  abre(["Abre o app"]) --> versao("Abaixo da versão mínima?")
  versao -->|"sim"| atualize["Atualize o app"]
  versao -->|"não"| sessao("Já entrou com o Google?")
  sessao -->|"não"| entrada["Tela de entrada"]
  sessao -->|"sim"| lista("E-mail na lista?")
  entrada -->|"entra"| lista
  lista -->|"não"| aguardando["Aguardando permissão"]
  lista -->|"sim"| bloqueio("Biometria ligada?")
  bloqueio -->|"sim"| travado["App bloqueado"]
  bloqueio -->|"não"| app["O app"]
  travado -->|"desbloqueia"| app
```

## Telas

| Tela | O que mostra |
|---|---|
| Entrada | A marca, o nome do app, uma frase sobre o app, o botão Entrar com Google, a nota de que só entra quem a família liberou e a versão do app |
| Aguardando permissão | O e-mail com que a pessoa entrou, o pedido para quem administra o app liberá-lo e o botão Sair |
| Atualize o app | A versão instalada e a exigida. Sem botão: a saída é instalar a versão nova |
| App bloqueado | A marca, "Livro-Caixa", "Use a digital ou o rosto para abrir o app." e o botão Desbloquear |
| Pedido do sistema | O título "Abrir o Livro-Caixa" e, como alternativa à biometria, o PIN, a senha ou o padrão do celular |

## Critérios de aceite

### Entrar

- [ ] O login é só pelo Google, sem e-mail e senha nem outro provedor
      ([Outras formas de login](../../04-escopo-excluido/03-outras-formas-de-login.md)).
- [ ] Um e-mail adicionado pelo admin consegue entrar.
- [ ] Um e-mail do Google fora da lista vê a tela de aguardando permissão e não chega a nenhuma
      outra tela.
- [ ] Liberado o e-mail, o app abre sozinho, sem a pessoa sair e entrar de novo.
- [ ] O e-mail removido da lista leva à tela de aguardando permissão, mesmo com o app aberto.

| Situação | O que acontece |
|---|---|
| Erro momentâneo ao ler a lista | Não leva à tela de aguardando permissão: só a resposta de que o e-mail não está na lista leva. O app tenta de novo sozinho, até decidir |
| Sem internet, e sem o e-mail da lista guardado no celular | A pessoa espera, sem prazo: o app não diz que ela não tem acesso sem ouvir o servidor |
| Erro com a pessoa já no app | Ela continua no app |
| Erro logo depois de entrar | Ela continua na tela de entrada, até a leitura responder |
| Sem nada decidido, a leitura só erra por 30 segundos seguidos | Cai na tela de aguardando permissão |
| Sai e entra de novo, até com a mesma conta, e a leitura ainda erra | Espera a nova leitura, sem se prender ao erro de antes. Os 30 segundos valem também aqui |

### Sair

- [ ] Em [Configurações](03-configuracoes.md), o ícone de sair, ao lado do nome, tira o membro da
      conta e volta para a entrada.
- [ ] Na tela de aguardando permissão, Sair volta para a entrada, para a pessoa usar outra conta do
      Google.

### O admin e a lista

- [ ] O admin é marcado à mão, direto no banco de dados. O app não tem tela para dar ou tirar esse
      papel.
- [ ] Só o admin vê a tela de e-mails permitidos, em [Configurações](03-configuracoes.md), onde
      adiciona e remove pessoas.
- [ ] Cada pessoa entra na lista só com o e-mail do Google, obrigatório.
- [ ] Quem ainda não entrou aparece na lista pelo e-mail.
- [ ] O admin remove o e-mail de uma pessoa que ainda não tem lançamentos, e ela deixa de entrar.

| Situação | O que acontece |
|---|---|
| Mais de uma conta marcada como admin | Todas funcionam como admin. O esperado é uma só, mas o app não confere |
| Adicionar sem o e-mail | A pessoa não é adicionada |
| O e-mail já está na lista | O app recusa |
| A pessoa já tem um lançamento: um pagamento, uma conta avulsa ou só uma contribuição | O app não deixa remover o e-mail, e ela não sai mais da lista |
| A pessoa é admin | O app não deixa remover o e-mail dela |

### O próprio nome

- [ ] Na primeira entrada, o nome da pessoa é o da conta Google.
- [ ] Cada membro muda o próprio nome em [Configurações](03-configuracoes.md), pelo lápis ao lado do
      nome, e responde por ele.
- [ ] Ninguém muda o nome de outra pessoa, nem o admin.
- [ ] O nome tem até 60 caracteres.
- [ ] O app mostra sempre o nome atual: nos lançamentos da pessoa, inclusive nos registrados antes da
      troca, e na separação por membro do [Início](../01-principal/01-inicio.md).

| Situação | O que acontece |
|---|---|
| A conta Google não tem nome | O app usa o começo do e-mail, até o @ |
| O nome da conta passa de 60 caracteres | É cortado nesse limite |
| Trocar para um nome vazio | A troca não é salva |

### Versão mínima

É a versão do app que os dados exigem, como a 0.5.0. Um app desatualizado não deve ser usado, e por isso
a mínima, lida uma vez, vale também sem rede. O diagrama a seguir mostra o que o app faz a cada
conferência.

```mermaid
flowchart TD
  accTitle: Quando a tela de atualização aparece
  confere(["Abre do zero, ou o Início volta a aparecer"]) --> leu("Tem uma versão mínima para comparar?")
  leu -->|"sim"| abaixo("O app está abaixo dela?")
  leu -->|"não"| abre["O app abre"]
  abaixo -->|"não"| abre
  abaixo -->|"sim"| atualiza["Só a tela de atualização"]
```

- [ ] A versão mínima muda só pelas
      [migrações de dados](../../05-arquitetura/02-operacao/01-migracoes-de-dados.md#a-versão-do-banco):
      nenhuma tela do app a muda. Quem a lê e quem a grava está no
      [Modelo de Dados](../../05-arquitetura/01-sistema/02-dados.md#versão-mínima).
- [ ] Abaixo dela, o app mostra só a tela de atualização. Nenhuma outra fica disponível, nem a de
      entrada, nem para quem está logado e liberado.
- [ ] A comparação é número a número (maior, menor e correção), porque a 0.10.0 vem depois da 0.9.0, e
      comparar como texto erraria. A versão igual à mínima passa.
- [ ] O app confere quando abre do zero e sempre que o [Início](../01-principal/01-inicio.md) volta a
      aparecer, por exemplo ao voltar de Configurações. Voltar do segundo plano para outra tela não
      confere.
- [ ] Se o mínimo sobe com o app aberto, a pessoa segue usando até voltar ao Início, e aí a tela de
      atualização aparece.
- [ ] A [migração](../../05-arquitetura/02-operacao/01-migracoes-de-dados.md#a-publicação-de-uma-versão-com-migração)
      que sobe o mínimo roda só depois de o APK da versão nova chegar à família.

| Situação | O que acontece |
|---|---|
| A versão mínima não está gravada, não são três números separados por ponto, não chega em 3 segundos ou, sem internet, nunca foi lida neste celular | O app abre |
| Sem internet, com o mínimo já lido uma vez | Vale o que o celular guardou: abaixo dele, a tela de atualização continua |
| App anterior à conferência da versão mínima, como a 0.3.0 | Continua funcionando até a família instalar uma versão que a faça |

### Ligar a biometria

Cada pessoa pode proteger o que está no app sem poder ficar trancada fora dele: ligar já pede a
biometria, e só liga quem viu que consegue abrir. A opção é a linha Entrar com biometria, na seção Neste
celular de [Configurações](03-configuracoes.md).

A linha depende da biometria do celular (digital ou rosto) e da opção; a linha Notificações, da mesma
seção, aparece sempre:

| Biometria no celular | Opção | A linha |
|---|---|---|
| Nenhuma cadastrada | Desligada | Não aparece |
| Ao menos uma cadastrada | Desligada até a pessoa ligar | Aparece |
| Apagada depois de ligar | Ligada | Continua, e o interruptor desliga a opção. Desligada, a linha some |

- [ ] Ligar o interruptor pede a biometria, ou o PIN do celular, uma vez, e a opção só liga se a pessoa
      passar.
- [ ] Desligar o interruptor não pede nada.
- [ ] A opção vale por celular: fica guardada nele, não nos dados da família, e o outro celular da mesma
      pessoa começa com ela desligada.

| Situação | O que acontece |
|---|---|
| A pessoa cancela o pedido ao ligar | A opção fica desligada, sem aviso |
| O celular não consegue guardar a opção | O app mostra um aviso de erro, e o interruptor fica como estava |
| Os dados do app são limpos | A opção desliga |
| O app é reinstalado, ou instalado num celular novo | A opção pode voltar ligada, pelo backup do Android |

### Entrar com biometria

Os 10 minutos de folga deixam quem atendeu uma ligação ou olhou outro app voltar direto.

- [ ] Com a [opção ligada](#ligar-a-biometria), abrir o app do zero pede a biometria.
- [ ] Voltar do segundo plano depois de 10 minutos ou mais fora pede a biometria. Antes disso, não
      pede.
- [ ] O pedido abre sozinho com a tela "App bloqueado", assim que o app está na frente.
- [ ] Cancelar o pedido deixa o app nessa tela, e o Desbloquear pede a biometria de novo.
- [ ] O botão Voltar do Android não sai da tela "App bloqueado".
- [ ] A tela de atualização, a de entrada e a de aguardando permissão ficam na frente do bloqueio,
      que só cobre quem está logado e liberado.
- [ ] Desbloqueado, o app volta à mesma tela em que a pessoa estava, com o que ela estava
      preenchendo.

| Situação | O que acontece |
|---|---|
| O app vai para o segundo plano durante a abertura | O pedido não fica preso: espera a pessoa voltar e abre uma vez |
| A pessoa abre o app sem estar logada e depois entra | O bloqueio aparece assim que a entrada é liberada |
| Um comprovante é [compartilhado](../01-principal/05-comprovantes.md#receber-de-outro-app) com o app bloqueado | A escolha da conta abre por baixo do bloqueio e aparece, com o arquivo, ao desbloquear |
| Ao pedir, o celular não tem mais biometria nem bloqueio de tela (apagados com a opção ligada) | O app desliga a opção e abre |
| Sem biometria, mas com PIN, senha ou padrão | O pedido do sistema segue por ele |
