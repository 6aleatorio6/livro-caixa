import { useToastStore } from '@/core/store/toast.store';

import { ToastContent } from './components/ToastContent/ToastContent';

/**
 * O aviso do `useToastStore`, no pé da tela, acima da barra de navegação e do botão flutuante da tela em foco. Montado
 * uma vez, pelo `AppContainer`.
 */
export function AppToast() {
  const toast = useToastStore((state) => state.toast);

  // O conteúdo é um componente à parte para o cache do React Compiler nascer a cada aviso. Num componente que fica
  // montado o app todo, os estilos memorizados sobreviviam à troca de tema do Android, e o texto saía com a cor do
  // tema antigo sobre o fundo do novo.
  return toast ? <ToastContent toast={toast} /> : null;
}
