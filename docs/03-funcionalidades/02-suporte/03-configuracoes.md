# Configurações

A terceira aba do app reúne o que se usa pouco. Todo membro muda ali o próprio nome, o que vale só para o
próprio celular e os cadastros da família; o admin também libera e remove e-mails.

## Telas

| Parte da aba | O que mostra |
|---|---|
| Quem está logado | O nome, o e-mail, a marca de admin para o admin, o lápis que troca o [próprio nome](01-acesso.md#o-próprio-nome) e o ícone de [sair](01-acesso.md#sair) |
| Neste celular | A linha [Entrar com biometria](#entrar-com-biometria), quando aparece, com o texto "Pede a digital ou o rosto ao abrir o app e depois de 10 minutos fora" e um interruptor |
| Neste celular | A linha [Notificações](04-notificacoes.md#os-ajustes-do-android), em todo celular, com o texto "Abre os ajustes do Android para o app" e a seta |
| Da família | [Contas Recorrentes](../01-principal/02-contas-recorrentes.md) e [Tags](02-tags.md) |
| Só para o admin | [E-mails permitidos](01-acesso.md#o-admin-e-a-lista) |

## Critérios de aceite

### Entrar com biometria

O que o app faz com a opção ligada está em [Acesso](01-acesso.md#entrar-com-biometria). Ligar pede a
biometria para ninguém se trancar fora do app: só liga quem viu que consegue abrir.

- [ ] Sem biometria cadastrada no celular (digital ou rosto) e com a opção desligada, a linha não aparece,
      e a seção Neste celular mostra só a linha Notificações.
- [ ] Com ao menos uma biometria cadastrada, a seção mostra a linha, com o interruptor desligado até a
      pessoa ligar, e a linha Notificações.
- [ ] Com a opção ligada e a biometria apagada do celular, a linha continua na tela, e o interruptor
      desliga a opção. Desligada a opção, a linha some.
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
