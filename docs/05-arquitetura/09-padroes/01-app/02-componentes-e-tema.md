# Componentes e tema

Como escrever um componente ou uma tela de `apps/mobile`. O lugar do arquivo está em
[Estrutura](01-estrutura.md).

## O design é a especificação

**O componente tem as variantes, os tamanhos e todos os estados do desenho:** padrão, pressionado,
com foco, desabilitado, com erro e carregando. O desenho é o quadro `08 Componentes` de
`design/livro-caixa.pen`.

Um estado que o quadro não desenha segue o padrão mais próximo dele, e o *commit* diz qual.

## Tema

**Todo valor vem do tema, em `src/core/theme`.**

| O quê | De onde |
|---|---|
| Cor | `theme.colors.<papel>`, os papéis do Material 3 |
| Texto | `theme.typography.<papel>` |
| Espaçamento | `theme.spacing.<tamanho>` |
| Raio | `theme.radii.<tamanho>` |
| Opacidade de pressionado e desabilitado | `theme.opacity` |

O `StyleSheet` é o do `react-native-unistyles`, que acompanha o tema claro ou escuro do celular
([ADR-0002](../../08-adrs/ADR-0002-tema-no-unistyles.md)). O estilo que depende de uma *prop* é uma
função dentro dele:

```tsx
// apps/mobile/src/shared/components/FilterChip/FilterChip.tsx
const styles = StyleSheet.create((theme) => ({
  chip: (isSelected: boolean, isPressed: boolean) => ({
    // …
    height: 32, // a altura do design, sem token
    paddingHorizontal: theme.spacing.medium,
    borderRadius: theme.radii.small,
    borderWidth: 1,
    borderColor: isSelected ? theme.colors.secondaryContainer : theme.colors.outlineVariant,
    backgroundColor: isSelected ? theme.colors.secondaryContainer : 'transparent',
    opacity: isPressed ? theme.opacity.pressed : 1,
  }),
}));
```

O lint recusa cor, espaçamento, raio e fonte escritos à mão (`apps/mobile/oxlint.config.mts`). Sem
token no design, o valor leva `oxlint-disable` com o motivo. Altura e largura o lint não confere:
ficam como número, com o comentário.

Fora de um estilo, como na cor de um ícone, o tema vem de `useUnistyles()`.

### As cores das tags

**Quem muda uma cor de [tag](../../../03-funcionalidades/02-suporte/02-tags.md#cores) mantém os limites
dela, no tema claro e no escuro,** que `apps/mobile/src/core/theme/tagColors.test.ts` confere:

- a bolinha tem contraste de pelo menos 3:1 com cada fundo em que aparece, e o ícone do círculo, de pelo
  menos 3:1 com a cor do círculo;
- duas cores quaisquer da lista, e a do Sem tag, ficam a pelo menos 0,085 de distância no OKLab, um
  espaço de cor em que a distância acompanha o quanto o olho vê de diferença entre as duas.

## Peças de base

**Texto, tela e ícone saem sempre das mesmas peças.**

| Para | Use |
|---|---|
| Texto | `AppText`, com `variant` (tipografia) e `color` (cor) |
| Raiz da tela | `Screen`: o fundo do tema e o recuo das barras do sistema |
| Corpo que rola | `ScreenContent` |
| Ícone | `lucide-react-native` ([Plataforma e Stack](../../01-sistema/01-app.md)) |

`AppText`, `Screen` e `ScreenContent` ficam em `src/shared/components/`. Em `core`, que não importa
`shared`, o texto é o `Text` do React Native, estilizado pelo tema. A folha de baixo dos detalhes do
lançamento usa `BottomSheet` no lugar de `Screen`.

O ícone do app e as ilustrações são desenhados para a marca, e não tirados de um pacote.

## Acessibilidade

**Cada controle diz o papel, o rótulo e o estado.** Quem tem só o ícone também leva rótulo. O lint
cobra o papel e o rótulo de um `Pressable`; o estado fica com quem escreve.

```tsx
// apps/mobile/src/shared/components/Button/Button.tsx
<Pressable
  accessibilityRole="button"
  accessibilityLabel={accessibilityLabel ?? label}
  accessibilityState={{ disabled: isInactive, busy: isLoading }}
  // …
>
```

## React

**Não memorize à mão: sem `useMemo`, `useCallback` e `memo`.** O React Compiler está ligado e
memoriza sozinho; um caso medido leva supressão, com o motivo. O `ref` é uma *prop* comum, sem
`forwardRef`.
