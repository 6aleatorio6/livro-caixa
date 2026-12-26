import { act, userEvent } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

import { hideToast } from '@/core/utils/storeActions/hideToast';
import { showToast } from '@/core/utils/storeActions/showToast';
import { StackWithToast } from '@/shared/testing/StackWithToast';

import { ExtendedFab } from './ExtendedFab';

afterEach(() => {
  hideToast();
});

function ListPage() {
  const [hasButton, setHasButton] = useState(true);
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Tirar o botão" onPress={() => setHasButton(false)}>
        <Text>Tirar o botão</Text>
      </Pressable>
      {hasButton ? <ExtendedFab icon={Plus} label="Nova tag" onPress={() => {}} /> : null}
    </>
  );
}

async function renderListWithToast() {
  await renderRouter(
    { _layout: StackWithToast, index: ListPage, form: () => <Text>Formulário</Text> },
    { initialUrl: '/' },
  );
  await act(async () => showToast('Tag criada'));
}

describe('ExtendedFab', () => {
  it('Should keep the toast above it only while its screen is in focus', async () => {
    await renderListWithToast();
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 94 });

    await act(async () => router.push('/form'));
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 12 });

    await act(async () => router.back());
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 94 });
  });

  it('Should let the toast go back down once it unmounts', async () => {
    await renderListWithToast();
    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 94 });

    await userEvent.setup().press(screen.getByRole('button', { name: 'Tirar o botão' }));

    expect(screen.getByRole('alert')).toHaveStyle({ bottom: 12 });
  });
});
