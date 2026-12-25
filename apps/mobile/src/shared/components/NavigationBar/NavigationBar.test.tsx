import { act, fireEvent } from '@testing-library/react-native';
import { router, Stack } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { Text } from 'react-native';

import { AppToast } from '@/core/components/AppToast/AppToast';
import { hideToast } from '@/core/utils/storeActions/hideToast';
import { showToast } from '@/core/utils/storeActions/showToast';

import { NavigationBar } from './NavigationBar';

afterEach(() => {
  hideToast();
});

function Layout() {
  return (
    <>
      <Stack />
      <AppToast />
    </>
  );
}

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
        _layout: Layout,
        '(tabs)/_layout': TabsLayout,
        '(tabs)/index': () => <Text>Página do início</Text>,
        form: () => <Text>Formulário</Text>,
      },
      { initialUrl: '/' },
    );
    // A altura medida, que cresce com a fonte maior: o evento sobe do rótulo até a barra.
    await fireEvent(screen.getByText('Início'), 'layout', { nativeEvent: { layout: { height: 100 } } });
    await act(async () => showToast('Pagamento registrado.'));
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 114 });

    await act(async () => router.push('/form'));
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 12 });

    await act(async () => router.back());
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 114 });
  });
});
