import { useFocusEffect } from 'expo-router';

import { occupyBottomArea } from '@/core/utils/storeActions/occupyBottomArea';

/**
 * Ocupa o pé da tela enquanto a tela de quem chama está em foco: as abas e as telas de baixo da pilha continuam
 * montadas e não contam. A altura vai sem o recuo do sistema; sem ela (ainda não medida), não ocupa nada.
 */
export function useBottomAreaWhileFocused(height: number | null) {
  // Sem `useCallback`: o React Compiler memoiza a função, e refazer o efeito só troca a área por uma igual.
  useFocusEffect(() => (height === null ? undefined : occupyBottomArea({ height })));
}
