import { create } from 'zustand';

import type { IBottomAreaState } from '@/core/types/BottomAreaState';

/** O que ocupa o pé da tela em foco, para o aviso subir acima. Muda só por `occupyBottomArea`. */
export const useBottomAreaStore = create<IBottomAreaState>(() => ({ areas: [] }));
