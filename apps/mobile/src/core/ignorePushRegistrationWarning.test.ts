import { LogBox } from 'react-native';

import './ignorePushRegistrationWarning';
import { PUSH_REGISTRATION_WARNING } from './notifications/pushRegistrationWarning';

jest.mock('react-native', () => ({ LogBox: { ignoreLogs: jest.fn() } }));

describe('ignorePushRegistrationWarning', () => {
  // O módulo roda ao ser importado, antes do teste: o aviso tem de estar na lista desde a entrada do app.
  it('Should tell the LogBox to ignore the push registration warning in development', () => {
    expect(LogBox.ignoreLogs).toHaveBeenCalledWith([PUSH_REGISTRATION_WARNING]);
  });
});
