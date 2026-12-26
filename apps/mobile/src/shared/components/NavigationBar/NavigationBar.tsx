import { useState } from 'react';
import { View, type ViewProps } from 'react-native';
import { StyleSheet, useUnistyles } from 'react-native-unistyles';

import { useBottomAreaWhileFocused } from '@/shared/hooks/useBottomAreaWhileFocused/useBottomAreaWhileFocused';

/** A barra de navegação das abas. É ela que soma o recuo de baixo, por cima da barra de gestos. */
export function NavigationBar({ style, ...props }: Omit<ViewProps, 'onLayout'>) {
  const { rt } = useUnistyles();
  // Medida, e não somada: a barra cresce com a fonte do sistema.
  const [height, setHeight] = useState<number | null>(null);
  useBottomAreaWhileFocused(height === null ? null : height - rt.insets.bottom);

  return (
    <View
      accessibilityRole="tablist"
      {...props}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
      style={[styles.bar, style]}
    />
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  bar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceContainer,
    paddingTop: theme.spacing.medium,
    paddingHorizontal: theme.spacing.small,
    paddingBottom: theme.spacing.large + rt.insets.bottom,
  },
}));
