import { Stack } from 'expo-router';

import { AppToast } from '@/core/components/AppToast/AppToast';

/** O layout raiz dos testes que olham onde o aviso fica: a pilha e, por cima dela, o aviso, como no `AppContainer`. */
export function StackWithToast() {
  return (
    <>
      <Stack />
      <AppToast />
    </>
  );
}
