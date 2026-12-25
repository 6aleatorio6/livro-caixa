import { LogBox } from 'react-native';

import './ignorePushRegistrationWarning';

jest.mock('react-native', () => ({ LogBox: { ignoreLogs: jest.fn() } }));

describe('ignorePushRegistrationWarning', () => {
  // O módulo roda ao ser importado, antes do teste: o aviso tem de estar na lista desde a entrada do app.
  it('Should tell the LogBox to ignore the push registration warning in development', () => {
    expect(LogBox.ignoreLogs).toHaveBeenCalledWith([
      expect.stringContaining('Não deu para cadastrar este celular para as notificações.'),
    ]);
  });
});
