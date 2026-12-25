import { act, render, screen, userEvent } from '@testing-library/react-native';

import { Animated } from 'react-native';

import { useBottomAreaStore } from '@/core/store/bottomArea.store';
import { useToastStore } from '@/core/store/toast.store';
import type { IBottomArea } from '@/core/types/BottomArea';
import { showToast } from '@/core/utils/storeActions/showToast';

import { AppToast } from './AppToast';

// O driver nativo não existe no Jest, e a animação nunca terminaria: aqui o mesmo tempo corre pelo driver do
// JavaScript, com os timers falsos.
const timing = Animated.timing;
beforeEach(() => {
  jest
    .spyOn(Animated, 'timing')
    .mockImplementation((value, config) => timing(value, { ...config, useNativeDriver: false }));
});

/** Passa a espera e o surgimento do aviso, que até lá não recebe o toque. */
async function finishEntrance() {
  await act(async () => jest.advanceTimersByTime(500));
}

// O teste do timer liga os timers falsos; o relógio real volta mesmo quando ele falha, para não vazar aos seguintes.
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
  useBottomAreaStore.setState({ areas: [] });
  miniRuntime.insets.bottom = 0;
});

// O mock do Unistyles zera os recuos do sistema; um recuo de 24 mostra se ele entra uma vez na conta.
const { miniRuntime } = (
  jest.requireMock('react-native-unistyles') as {
    UnistylesRuntime: { miniRuntime: { insets: { bottom: number } } };
  }
).UnistylesRuntime;

describe('AppToast', () => {
  it('Should show the message while the toast is visible', async () => {
    useToastStore.setState({ toast: { message: 'Conta salva', kind: 'success' } });

    await render(<AppToast />);

    expect(screen.getByRole('alert')).toHaveTextContent('Conta salva');
  });

  it('Should show nothing once the toast is hidden', async () => {
    useToastStore.setState({ toast: null });

    await render(<AppToast />);

    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('Should show no action button when the toast has no action', async () => {
    useToastStore.setState({ toast: { message: 'Conta salva', kind: 'success' } });

    await render(<AppToast />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('Should call the action and hide the toast when its button is pressed', async () => {
    jest.useFakeTimers();
    const onPress = jest.fn();
    useToastStore.setState({
      toast: { message: 'Internet de outubro pulada.', kind: 'success', action: { label: 'Desfazer', onPress } },
    });
    await render(<AppToast />);
    await finishEntrance();

    await userEvent
      .setup({ advanceTimers: jest.advanceTimersByTime })
      .press(screen.getByRole('button', { name: 'Desfazer' }));

    expect(onPress).toHaveBeenCalledTimes(1);
    expect(useToastStore.getState().toast).toBeNull();
  });

  it('Should leave no hide timer armed after the action closes the toast', async () => {
    jest.useFakeTimers();
    showToast('Internet de outubro pulada.', 'success', { label: 'Desfazer', onPress: jest.fn() });
    await render(<AppToast />);
    await finishEntrance();

    await userEvent
      .setup({ advanceTimers: jest.advanceTimersByTime })
      .press(screen.getByRole('button', { name: 'Desfazer' }));

    expect(jest.getTimerCount()).toBe(0);
  });

  // 24 de recuo; a barra, 106 (já com o recuo); o botão, 80 (24 de respiro e 56 de altura).
  it.each<[string, IBottomArea[], number]>([
    ['nothing is below it', [], 36],
    ['there is a floating button', [{ kind: 'button', height: 80 }], 118],
    ['there is the navigation bar', [{ kind: 'bar', height: 106 }], 120],
    [
      'there is a button above the bar',
      [
        { kind: 'bar', height: 106 },
        { kind: 'button', height: 80 },
      ],
      200,
    ],
  ])('Should sit above what is below it when %s', async (_case, areas, bottom) => {
    miniRuntime.insets.bottom = 24;
    useBottomAreaStore.setState({ areas });
    useToastStore.setState({ toast: { message: 'Tag criada', kind: 'success' } });

    await render(<AppToast />);

    expect(screen.getByRole('alert')).toHaveStyle({ bottom });
  });

  it('Should stay invisible for a while, letting taps through, and only then fade in', async () => {
    jest.useFakeTimers();
    useToastStore.setState({ toast: { message: 'Tag criada', kind: 'success' } });

    await render(<AppToast />);
    // O texto já está na árvore, para o leitor de tela o anunciar.
    expect(screen.getByRole('alert')).toHaveTextContent('Tag criada');
    await act(async () => jest.advanceTimersByTime(99));
    expect(screen.getByRole('alert')).toHaveStyle({ opacity: 0.01 });
    expect(screen.getByRole('alert').props.pointerEvents).toBe('none');

    await finishEntrance();
    expect(screen.getByRole('alert')).toHaveStyle({ opacity: 1 });
    expect(screen.getByRole('alert').props.pointerEvents).toBe('auto');
  });
});
