import { useBottomAreaStore } from '@/core/store/bottomArea.store';
import type { IBottomArea } from '@/core/types/BottomArea';

/** Registra a área e devolve a função que a libera: cada um tira só a sua, em qualquer ordem. */
export function occupyBottomArea(area: IBottomArea): () => void {
  useBottomAreaStore.setState(({ areas }) => ({ areas: [...areas, area] }));
  return () => useBottomAreaStore.setState(({ areas }) => ({ areas: areas.filter((other) => other !== area) }));
}
