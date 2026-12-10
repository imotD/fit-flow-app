import '@testing-library/jest-dom';
import { describe, expect, test, vi } from 'vitest';
import {
  cleanup,
  createEvent,
  fireEvent,
  getQueriesForElement,
  render,
} from '@lynx-js/react/testing-library';

import { BottomTabBar } from '../BottomTabBar.js';

// bindtap ada di view root tab; event dari teks anak harus bubble ke parent.
// fireEvent.tap() tidak menerima init bubbles (Object.assign ke Event gagal),
// jadi buat Event lewat createEvent lalu dispatch generik.
function fireBubbleTap(element: Element): void {
  fireEvent(
    element as HTMLElement,
    createEvent('bindEvent:tap', element, { bubbles: true }),
  );
}

function tapTab(label: string): void {
  const { getByText } = getQueriesForElement(elementTree.root!);
  fireBubbleTap(getByText(label) as HTMLElement);
}

describe('BottomTabBar', () => {
  test('render 3 tab: Beranda, Progres, Pengaturan', () => {
    const { getByText } = render(
      <BottomTabBar activeTab="home" onSelect={() => {}} />,
    );

    expect(getByText('Beranda')).toBeInTheDocument();
    expect(getByText('Progres')).toBeInTheDocument();
    expect(getByText('Pengaturan')).toBeInTheDocument();
    cleanup();
  });

  test('tap tab memanggil onSelect dengan route yang benar', () => {
    const onSelect = vi.fn();
    render(<BottomTabBar activeTab="home" onSelect={onSelect} />);

    tapTab('Progres');
    expect(onSelect).toBeCalledTimes(1);
    expect(onSelect).toHaveBeenLastCalledWith('progress');

    tapTab('Pengaturan');
    expect(onSelect).toHaveBeenLastCalledWith('settings');
    cleanup();
  });

  test('tab aktif: pill --brand-surface (class aktif) hanya pada tab aktif', () => {
    const { getByTestId } = render(
      <BottomTabBar activeTab="progress" onSelect={() => {}} />,
    );

    expect(getByTestId('bottom-tab-pill-progress')).toHaveClass(
      'bottom-tab__pill--active',
    );
    expect(getByTestId('bottom-tab-pill-home')).not.toHaveClass(
      'bottom-tab__pill--active',
    );
    expect(getByTestId('bottom-tab-pill-settings')).not.toHaveClass(
      'bottom-tab__pill--active',
    );
    cleanup();
  });
});
