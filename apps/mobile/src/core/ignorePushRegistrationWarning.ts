import { LogBox } from 'react-native';

import { PUSH_REGISTRATION_WARNING } from './notifications/pushRegistrationWarning';

// Só em desenvolvimento: num aparelho sem o Google Play, como o redroid, o cadastro das notificações falha, e a barra do
// aviso ("Open debugger to view warnings.") cobre a barra de navegação e engole o toque. O LogBox só deixa de mostrar
// o aviso: o `console.warn` continua chegando ao terminal do Metro.
if (__DEV__) {
  LogBox.ignoreLogs([PUSH_REGISTRATION_WARNING]);
}
