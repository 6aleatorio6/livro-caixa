import { useEffect, useState } from 'react';
import { Animated, Pressable, Text, useAnimatedValue } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { useBottomAreaStore } from '@/core/store/bottomArea.store';
import type { IColorRole } from '@/core/types/ColorRole';
import type { IToast } from '@/core/types/Toast';
import type { IToastKind } from '@/core/types/ToastKind';
import { hideToast } from '@/core/utils/storeActions/hideToast';

// A área de toque do botão passa do texto, que é pequeno; o design não a desenha.
const ACTION_HIT_SLOP = 8;

// Ao salvar um formulário, o aviso nasce antes de a tela de baixo voltar, e saltaria para cima do botão dela: a espera
// o mostra já no lugar.
const ENTRANCE_DELAY_MS = 100;
const FADE_DURATION_MS = 150;
// Não é 0: o Android trata a view de alfa 0 como invisível, e o leitor de tela poderia não anunciar o aviso.
const HIDDEN_OPACITY = 0.01;

// O aviso de erro usa as cores de erro do tema; o de sucesso, as inversas, que destacam o aviso da tela.
const COLORS_BY_KIND: Record<IToastKind, { background: IColorRole; message: IColorRole; action: IColorRole }> = {
  success: { background: 'inverseSurface', message: 'inverseOnSurface', action: 'inversePrimary' },
  error: { background: 'errorContainer', message: 'onErrorContainer', action: 'onErrorContainer' },
};

export interface IToastContentProps {
  toast: IToast;
}

/** O desenho de um aviso, acima do que ocupa o pé da tela em foco. Só o `AppToast` o monta. */
export function ToastContent({ toast }: IToastContentProps) {
  const areas = useBottomAreaStore((state) => state.areas);
  const barHeight = areas.find((area) => area.kind === 'bar')?.height ?? null;
  const buttonHeight = areas.find((area) => area.kind === 'button')?.height ?? 0;
  const { message, kind, action } = toast;

  // Uma vez por montagem: o aviso que substitui outro visível não pisca.
  const opacity = useAnimatedValue(HIDDEN_OPACITY);
  const [isEntering, setIsEntering] = useState(true);
  useEffect(() => {
    // O `Animated` do React Native não segue a escala de animação do Android: a espera vale com as animações desligadas.
    const entrance = Animated.timing(opacity, {
      toValue: 1,
      delay: ENTRANCE_DELAY_MS,
      duration: FADE_DURATION_MS,
      useNativeDriver: true,
    });
    entrance.start(({ finished }) => {
      if (finished) setIsEntering(false);
    });
    return () => entrance.stop();
  }, [opacity]);

  // Com a ação, o aviso não agrupa o conteúdo para o leitor de tela: o botão precisa ser um foco próprio.
  return (
    <Animated.View
      // Enquanto não aparece, o toque passa para o que está atrás.
      pointerEvents={isEntering ? 'none' : 'auto'}
      accessible={!action}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.toast(kind, barHeight, buttonHeight), { opacity }]}
    >
      <Text style={styles.message(kind)}>{message}</Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={action.label}
          hitSlop={ACTION_HIT_SLOP}
          onPress={() => {
            hideToast();
            action.onPress();
          }}
        >
          <Text style={styles.action(kind)}>{action.label}</Text>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

// O core não importa do shared: o texto usa o papel de tipografia do tema direto, sem o AppText.
const styles = StyleSheet.create((theme, rt) => ({
  toast: (kind: IToastKind, barHeight: number | null, buttonHeight: number) => ({
    position: 'absolute',
    left: theme.spacing.largeIncreased,
    right: theme.spacing.largeIncreased,
    // A altura da barra já traz o recuo do sistema. Acima dela ou do botão, o vão é o do design (14).
    bottom:
      (barHeight ?? rt.insets.bottom) +
      buttonHeight +
      (barHeight === null && buttonHeight === 0 ? theme.spacing.medium : theme.spacing.mediumIncreased),
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: theme.spacing.large,
    paddingHorizontal: theme.spacing.large,
    paddingVertical: theme.spacing.mediumIncreased,
    borderRadius: theme.radii.small,
    backgroundColor: theme.colors[COLORS_BY_KIND[kind].background],
  }),
  // O texto quebra a linha antes de empurrar o botão para fora do aviso.
  message: (kind: IToastKind) => ({
    flexShrink: 1,
    flexGrow: 1,
    ...theme.typography.bodyMedium,
    color: theme.colors[COLORS_BY_KIND[kind].message],
  }),
  action: (kind: IToastKind) => ({
    ...theme.typography.labelLarge,
    color: theme.colors[COLORS_BY_KIND[kind].action],
  }),
}));
