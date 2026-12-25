# Tags

Etiquetas com nome e cor que classificam as [contas recorrentes](../01-principal/02-contas-recorrentes.md)
e as [contas avulsas](../01-principal/04-conta-avulsa.md). Qualquer membro cria e altera tags, numa tela
própria, na aba [Configurações](03-configuracoes.md).

## Telas

| Tela | O que mostra |
|---|---|
| Lista de tags | Cada tag com o nome, quantas contas a usam e o ícone de tag num círculo da cor dela |
| Seletor de cor, ao criar e ao alterar | Uma amostra, um círculo na cor, para cada uma das oito cores. A escolhida leva uma marca de ✓ |

## Critérios de aceite

### Criar e alterar

- [ ] Qualquer membro cria uma tag com um nome, de até 30 caracteres, e uma das cores da lista.
- [ ] Qualquer membro altera o nome e a cor de uma tag.
- [ ] A tag criada aparece para escolha na conta recorrente e na conta avulsa.
- [ ] O nome é único, sem diferença entre maiúsculas e minúsculas nem entre letras com e sem acento: com a
      tag "Saúde" criada, o app recusa uma nova tag "saude" e a troca do nome de outra tag para "SAÚDE".

### Cores

As oito cores vêm do design, discretas e bem distintas entre si.

- [ ] A lista é fixa: Madeira, Musgo, Petróleo, Ardósia, Azul, Anil, Uva e Amora. O membro escolhe uma
      delas e não cria cores novas.
- [ ] O leitor de tela anuncia cada amostra do seletor pelo nome da cor.
- [ ] Nos temas claro e escuro, a bolinha da tag tem contraste de pelo menos 3:1 com cada fundo em que
      aparece, e o ícone do círculo, de pelo menos 3:1 com a cor do círculo.
- [ ] Duas cores quaisquer da lista, e a do Sem tag, ficam a pelo menos 0,085 de distância no OKLab, um
      espaço de cor em que a distância acompanha o quanto o olho vê de diferença entre as duas.

| Situação | O que acontece |
|---|---|
| Tag criada antes da mudança das cores | Continua com a mesma cor da lista e a mostra no valor novo, sem nenhuma alteração no banco. Lavanda virou Uva, Ameixa virou Amora, e as outras seis mantêm o nome |

### Uso nas contas e exclusão

Com uma tag por conta, a separação por tag do [Início](../01-principal/01-inicio.md) soma o que a família
pagou no mês sem contar uma conta duas vezes.

- [ ] A tag é opcional, na conta recorrente e na conta avulsa.
- [ ] Cada conta, recorrente ou avulsa, tem no máximo uma tag: escolher outra troca a anterior.
- [ ] Excluir uma tag sem uso pede confirmação.

| Situação | O que acontece |
|---|---|
| Alguma conta, recorrente ou avulsa, usa a tag | O app não deixa excluí-la |
