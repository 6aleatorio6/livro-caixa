# Documentação

Onde cada coisa é escrita, o que cabe em cada página e até onde ela cresce. Vale para quem escreve
em `docs/` ou em `.claude/`, pessoa ou IA. O porquê está no
[ADR-0015](../../08-adrs/ADR-0015-um-dono-para-cada-fato.md).

## Um dono para cada fato

**Cada fato é escrito num lugar só; os outros lugares linkam esse.** Duas cópias divergem sem
ninguém notar.

| O quê | Onde |
|---|---|
| Por que o app existe e quem o usa | [Visão Geral](../../../01-visao-geral/01-contexto.md) |
| O que um termo quer dizer | [Glossário](../../../02-negocio/01-glossario.md) |
| O que o app faz e suas regras de negócio | Página de funcionalidade, uma por funcionalidade, em `docs/03-funcionalidades/` (`01-principal/` ou `02-suporte/`) |
| O que fica de fora do app | [Escopo Excluído](../../../04-escopo-excluido/index.md), uma página por item |
| Com que o sistema é feito e como guarda os dados | Página de [Sistema](../../01-sistema/01-app.md) |
| Como preparar, migrar e publicar | Página de [Operação](../../02-operacao/01-migracoes-de-dados.md) |
| O que está mais complicado do que precisa, e a saída | [Débito Técnico](../../03-debito-tecnico.md) |
| Por que se decidiu, o que perdeu e o que custa | [ADR](../../08-adrs/index.md) |
| A regra de código de hoje | Página de [Padrões](../index.md) |
| O arquivo recebido: planilha, PDF, transcrição | `docs/06-anexos/`, pasta criada com o primeiro |
| Como rodar o repositório e o portal | O `README.md` da raiz e o de `apps/docusaurus/` |
| O que o lint confere (pastas, imports, nomes) | A configuração do lint, citada pelo arquivo |
| O que só a IA faz | *Skill* ou *rule* em `.claude/`, ou o `CLAUDE.md` da pasta |

## O que ganha ADR

**A decisão que teve alternativa de verdade e custa retrabalho para desfazer.** A alternativa
precisa estar registrada num *commit*, num plano ou numa página: o que não tem registro não entra.

Sem isso, a regra fica só na página, com o porquê numa frase.

## O que cabe em cada página

**O que vale vem primeiro; o porquê, depois.** O que ainda não se sabe fica na própria página, como
"a validar".

### ADR

A decisão é a da data: a regra de hoje fica na página, que o ADR linka. O
[índice](../../08-adrs/index.md#como-usar) tem o modelo e diz como alterar um ADR.

### Página de padrão

- Um assunto por página, com a regra em negrito no começo de cada seção.
- O exemplo é código que existe no repositório, com o caminho na primeira linha.
- Ela é reescrita no mesmo *commit* que muda o código, sem contar como era antes.

### Página de funcionalidade

- No topo, um resumo (o que faz e para quem) e o [diagrama](#quando-desenhar).
- A tabela **Telas** traz só o texto de tela que é regra (o que a tela precisa dizer e por quê); os demais
  textos são do design.
- A tabela de campos, quando houver, é dona do que cada campo aceita: se é obrigatório, o valor
  inicial e os limites.
- Os **Critérios de aceite** são agrupados por assunto, um `###` cada. O critério, em item que dá
  para verificar, é o dono do caminho normal.
- A tabela **Situação → O que acontece**, no fim do grupo, é dona das exceções: falta, erro e prazo.
  Com uma linha só, ela vira critério.
- A prosa abre o grupo, em até três linhas e só se houver o porquê ou o exemplo. Não guarda regra.

### *Skill* e *rule*

**O que uma pessoa também segue vai para `docs/`; o `.claude/` aponta para lá.** Na *skill* ficam o
que a IA lê antes, o que o lint já acusa e as armadilhas da ferramenta.

`app-journeys` e `mermaid-diagrams` ficam inteiras, porque são procedimento da IA.

## Tamanho

**O teto de linhas depende do tipo da página.**

| Página | Teto |
|---|---|
| ADR | 40 linhas |
| Padrão | 120 linhas |
| `SKILL.md` que aponta para uma página | 30 linhas, com o cabeçalho |
| Funcionalidade | Sem teto: nenhuma regra sai para caber |
| Sistema, Operação e Débito Técnico | Sem teto |

## Quando desenhar

**Só quando o diagrama diz mais que a frase.** Os casos, o tipo de cada um e a sintaxe estão na
*skill* `mermaid-diagrams`.
