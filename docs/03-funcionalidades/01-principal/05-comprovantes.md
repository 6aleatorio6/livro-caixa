# Comprovantes

Todo [pagamento](03-pagamento-de-conta-recorrente.md), [conta avulsa](04-conta-avulsa.md) e
[contribuição](08-contribuicao.md) tem um comprovante, uma imagem ou um PDF, que o membro anexa no
app ou compartilha de outro app do Android. O app lê nele o valor pago e já o preenche no lançamento.

## Telas

| Tela | O que mostra |
|---|---|
| Escolha da conta, no compartilhamento | O comprovante anexado, "Conta avulsa", o filtro de mês, as contas a pagar do mês escolhido ("A pagar em novembro") e, embaixo, "Já pagas por outros em novembro" |
| Comprovante em tela cheia | O arquivo sobre fundo escuro, o Compartilhar no canto da barra e, embaixo, de que lançamento ele é |

## Critérios de aceite

### Formatos e tamanho

O diagrama a seguir mostra o que acontece com o arquivo conforme o tipo e o tamanho dele. A imagem
grande é reduzida em degraus, cada um menor que o anterior, até caber.

```mermaid
flowchart TD
  accTitle: O que o app faz com o arquivo pelo tipo e pelo tamanho
  arquivo(["Imagem ou PDF"]) --> cabe("Até 900 KB?")
  cabe -->|"sim"| original["Vai como está"]
  cabe -->|"não"| tipo("JPEG, PNG, WebP, HEIC ou HEIF?")
  tipo -->|"não"| recusa["Recusado"]
  tipo -->|"sim"| d1["2560 px: 82, 70, 60 e 50%"]
  d1 -->|"não coube"| d2["2048 px: 60 e 50%"]
  d2 -->|"não coube"| d3["1600 px: 50%"]
  d3 -->|"não coube"| recusa
  d1 -->|"coube"| webp["Salva em WebP"]
  d2 -->|"coube"| webp
  d3 -->|"coube"| webp
```

O piso é de 1600 px: abaixo dele, o valor de uma nota começa a ficar difícil de ler. Ex.: a foto de
um boleto feita com uma câmera de 12 MP tem 4032 px de largura e de 2 a 4 MB, e costuma caber já no
primeiro degrau.

- [ ] Cada comprovante tem até 900 KB: a imagem até esse tamanho é salva como está, e a maior é
      comprimida antes de salvar, sem ficar ilegível.
- [ ] Uma imagem JPEG, PNG, WebP, HEIC ou HEIF acima de 900 KB desce os degraus e fica com o
      primeiro resultado que cabe. Primeiro cai a qualidade, com o lado maior em 2560 px (82%, 70%,
      60% e 50%); depois o lado maior, para 2048 px (60% e 50%) e 1600 px (50%).
- [ ] A imagem comprimida é salva em WebP, qualquer que seja o formato de entrada: na mesma
      qualidade, ele fica menor que o JPEG, e o Android o abre sem nada a mais.
- [ ] Um PDF de até 900 KB é salvo como está, com qualquer número de páginas: o que o banco gera tem
      poucos KB.

| Situação | O que acontece |
|---|---|
| Imagem que não cabe nem com 1600 px e qualidade de 50%, ou cuja compressão falha | É recusada, e o membro escolhe outro arquivo |
| GIF acima de 900 KB | É recusado. Não passa pela compressão, que perderia os quadros depois do primeiro |
| PDF acima de 900 KB | É recusado, porque não é comprimido. O membro escolhe outro arquivo, como a foto ou o print da página que tem o pagamento |

### Anexar de dentro do app

- [ ] O membro escolhe uma imagem ou um PDF só entre os arquivos do celular. O app não abre a câmera
      nem a galeria.

### Receber de outro app

O diagrama a seguir mostra o que cada escolha abre.

```mermaid
flowchart TD
  accTitle: O que cada escolha abre ao compartilhar um comprovante
  envia(["Compartilha o arquivo com o app"]) --> logado("Está logado?")
  logado -->|"não"| entra["Faz o login e compartilha de novo"]
  logado -->|"sim"| escolha["Escolha da conta"]
  escolha -->|"Conta avulsa"| avulsa["Nova conta avulsa"]
  escolha -->|"uma conta a pagar"| pagamento["Pagamento do mês dela"]
  escolha -->|"uma já paga por outro"| contribuicao["Contribuição"]
```

- [ ] Ao compartilhar uma imagem ou um PDF em outro app do Android, este app aparece entre os
      destinos.
- [ ] A escolha da conta traz, de cima para baixo, "Conta avulsa", qualquer que seja o mês, o filtro de
      mês, as contas a pagar do mês escolhido e as desse mês já pagas por outros membros.
- [ ] O filtro são duas opções pequenas, "Este mês" e "Mês que vem", com a escolhida marcada. A tela abre
      em "Este mês", e o filtro vai só até o próximo, que já pode ser pago.
- [ ] Tocar em "Mês que vem" mostra as contas dele, após um carregamento curto.
- [ ] Um mês anterior não tem opção própria. Só com alguma conta atrasada, uma terceira opção,
      "Atrasadas", vem antes de "Este mês" e lista as de todos os meses anteriores, com o
      [selo](01-inicio.md#telas) e o dia em que venceram.
- [ ] As opções usam as palavras do selo do mês no [Início](01-inicio.md), sem o nome do mês. Por isso os
      títulos das listas levam o nome dele.
- [ ] A escolha abre, com o comprovante já anexado, a [conta avulsa](04-conta-avulsa.md), o
      [pagamento](03-pagamento-de-conta-recorrente.md) do mês da conta (o próximo, se ela veio da lista
      dele) ou a [contribuição](08-contribuicao.md).

| Situação | O que acontece |
|---|---|
| Conta atrasada já paga por outro, ou pulada | Fica fora das "Atrasadas" |
| Conta paga que não tem mais nada a receber (as contribuições chegaram ao valor pago) | Fica fora das já pagas por outros |
| Quem compartilha não está logado | Faz o login pelo Google, perde o arquivo e precisa compartilhá-lo de novo |

### O valor lido do comprovante

O diagrama a seguir mostra quando o valor lido vai para o campo, e quando nada é preenchido. O Mercado
Pago é um caso à parte porque escreve os centavos sem vírgula, e o teto é o maior valor que o campo
aceita ([Qual valor](#qual-valor)).

```mermaid
flowchart TD
  accTitle: O que o app faz com o que lê no comprovante
  pagina["Lê a imagem ou a página do PDF"] --> mercado("Mercado Pago sem a vírgula?")
  mercado -->|"sim"| teto("Passa do teto do campo?")
  mercado -->|"não"| quantos("Quantos valores diferentes em reais?")
  quantos -->|"um"| teto
  quantos -->|"nenhum"| proxima("PDF com outra página, até a 3ª?")
  proxima -->|"sim"| pagina
  proxima -->|"não"| nada["Nada é preenchido"]
  quantos -->|"dois ou mais"| nada
  teto -->|"sim"| nada
  teto -->|"não"| digitou("O membro já digitou o valor?")
  digitou -->|"sim"| fica["Fica o digitado"]
  digitou -->|"não"| preenche["Preenche o campo"]
```

- [ ] O app lê o texto no próprio celular, sem enviá-lo a um serviço de fora. A leitura acontece enquanto
      ele prepara o comprovante, com o carregamento que já cobre a tela.
- [ ] O valor lido preenche o valor pago do [pagamento](03-pagamento-de-conta-recorrente.md), da
      [conta avulsa](04-conta-avulsa.md), da [contribuição](08-contribuicao.md) ou da alteração, e o
      membro o confere antes de salvar.
- [ ] Do PDF, o app lê a primeira página e só passa à seguinte se ela não mostrar nenhum valor, até a
      terceira.

### Qual valor

- [ ] O valor em reais de um comprovante que mostra um só, mesmo repetido, preenche o valor pago.
- [ ] Com dois valores diferentes, como o do documento e o pago com juros, nada é preenchido.
- [ ] O valor zerado não conta: o Pix de R$ 30,00 com a tarifa de R$ 0,00 preenche R$ 30,00.
- [ ] O Mercado Pago escreve os centavos menores, acima do número e sem vírgula. O app o reconhece
      pelo número de operação e lê os dois últimos dígitos como os centavos: R$ 63⁹⁶ preenche
      R$ 63,96.
- [ ] Quando a leitura do Mercado Pago traz a vírgula, vale a regra de um só valor, e R$ 63,96
      também é preenchido.
- [ ] Um valor lido acima de R$ 9.999.999,99, o maior que o campo aceita, não preenche nada: é a
      leitura que colou dígitos.

### O valor no campo

- [ ] O valor lido preenche o campo enquanto o membro não digitou nele. O digitado fica, mesmo com
      outro comprovante.
- [ ] Com o valor lido, o campo diz "Veio do comprovante. Corrija se pagou outro valor."; na
      contribuição, "Veio do comprovante. Corrija se contribuiu com outro valor.". Digitado outro
      valor, volta o texto de antes.
- [ ] O pagamento aberto pelo compartilhamento já vem com o valor lido.
- [ ] O valor lido não é guardado: ele só preenche o campo.

| Situação | O que acontece |
|---|---|
| A leitura, somadas as páginas, passa de 8 s, ou falha | O comprovante segue anexado, sem o valor lido: o pagamento fica com o previsto ("Veio do valor previsto"), e a conta avulsa e a contribuição, com o campo vazio |
| A leitura termina depois do prazo | O que ela trouxer é descartado |
| O comprovante é trocado por um sem valor lido, ou recusado | O campo volta ao valor com que abriu: o previsto, no pagamento; o salvo, na alteração; vazio, na conta avulsa e na contribuição novas |

### Ver o comprovante

A imagem não tem zoom, porque o print longo lê melhor na largura da tela. Quem perde é a foto com letra
miúda, que não dá para ampliar.

- [ ] Qualquer membro abre o comprovante de qualquer lançamento, também o de outro membro, pelo Ver
      dos [detalhes do lançamento](07-detalhes-do-lancamento.md).
- [ ] Dois toques rápidos em Ver abrem um leitor só.
- [ ] A imagem abre em tela cheia dentro do app, na largura da tela, com a altura da proporção dela,
      e sem zoom. Um print longo, como o de um extrato, rola até o fim.
- [ ] O PDF abre em tela cheia dentro do app, sem sair para o leitor do celular, com as páginas
      rolando uma embaixo da outra e o zoom de pinça.
- [ ] Com mais de uma página, o PDF mostra a indicação "1 de 2".

### Compartilhar o comprovante salvo

- [ ] No comprovante aberto pelo Ver, o Compartilhar abre o compartilhar do Android com o arquivo,
      imagem ou PDF. Ex.: mandar o Pix da água pelo WhatsApp.
- [ ] O arquivo vai com o nome com que foi salvo, terminado na extensão do formato, porque o app que
      o recebe o reconhece por ela: a imagem comprimida vai como `.webp`, e o PDF salvo como
      "Boleto luz" vai como "Boleto luz.pdf".

| Situação | O que acontece |
|---|---|
| O arquivo ainda não chegou, ou não abre | O Compartilhar fica desligado |
| O compartilhar do Android já está aberto | O Compartilhar fica desligado: um segundo toque não abre outro |
| O compartilhar não abre | O app avisa "Não deu para compartilhar o comprovante.", e o Compartilhar volta a funcionar |

### Conferir antes de salvar

- [ ] No pagamento, na conta avulsa, na contribuição e na alteração, tocar no comprovante anexado, ou
      compartilhado, o abre em tela cheia, para conferir o valor enquanto se digita. Só o Trocar
      escolhe outro arquivo.
- [ ] Aberto antes de salvar, ele não tem a faixa do lançamento, que ainda não existe, nem o
      Compartilhar, porque o arquivo ainda é o do celular. Na alteração, o comprovante já salvo abre
      como pelo Ver.
- [ ] Na escolha da conta, tocar no comprovante o abre em tela cheia. Ali ele não se troca.
