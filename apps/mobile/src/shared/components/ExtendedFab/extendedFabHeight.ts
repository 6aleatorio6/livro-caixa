import { spacing } from '@/core/theme/spacing';

/** A altura do botão flutuante estendido, a do design, sem token. */
export const EXTENDED_FAB_HEIGHT = 56;

/** O respiro embaixo do botão, até a barra de navegação ou o recuo do sistema. */
export const EXTENDED_FAB_BOTTOM_GAP = spacing.extraLarge;

/** O que o botão ocupa do pé da tela, sem o recuo do sistema: a lista reserva esse espaço no fim, e o aviso o pula. */
export const EXTENDED_FAB_OCCUPIED_HEIGHT = EXTENDED_FAB_BOTTOM_GAP + EXTENDED_FAB_HEIGHT;
