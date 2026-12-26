import { act, fireEvent } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { Text } from 'react-native';

import { hideToast } from '@/core/utils/storeActions/hideToast';
import { showToast } from '@/core/utils/storeActions/showToast';
import { StackWithToast } from '@/shared/testing/StackWithToast';

import { NavigationBar } from './NavigationBar';

// O mock do Unistyles zera os recuos do sistema: o do `useUnistyles` (`insets`) e o das folhas de estilo
// (`miniRuntime`). Um recuo de 24 mostra se ele entra uma vez na conta.
const { insets, miniRuntime } = (
  jest.requireMock('react-native-unistyles') as {
    UnistylesRuntime: { insets: { bottom: number }; miniRuntime: { insets: { bottom: number } } };
  }
).UnistylesRuntime;

beforeEach(() => {
  insets.bottom = 24;
  miniRuntime.insets.bottom = 24;
});

afterEach(() => {
  hideToast();
  insets.bottom = 0;
  miniRuntime.insets.bottom = 0;
});

function TabsLayout() {
  return (
    <Tabs>
      <TabSlot />
      <TabList asChild>
        <NavigationBar>
          <TabTrigger name="index" href="/">
            <Text>Início</Text>
          </TabTrigger>
        </NavigationBar>
      </TabList>
    </Tabs>
  );
}

describe('NavigationBar', () => {
  it('Should keep the toast above its measured height only while the tabs are in focus', async () => {
    await renderRouter(
      {
        _layout: StackWithToast,
        '(tabs)/_layout': TabsLayout,
        '(tabs)/index': () => <Text>Página do início</Text>,
        form: () => <Text>Formulário</Text>,
      },
      { initialUrl: '/' },
    );
    // A altura medida, com o recuo, que cresce com a fonte maior: o evento sobe do rótulo até a barra.
    await fireEvent(screen.getByText('Início'), 'layout', { nativeEvent: { layout: { height: 100 } } });
    await act(async () => showToast('Pagamento registrado.'));
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 114 });

    await act(async () => router.push('/form'));
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 36 });

    await act(async () => router.back());
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 114 });
  });
});
