import '@testing-library/jest-dom';
import type { ReactNode } from 'react';
import { describe, expect, test, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  getQueriesForElement,
  render,
} from '@lynx-js/react/testing-library';

import { ErrorBoundary } from '../ErrorBoundary.js';

function Boom(): never {
  throw new Error('boom');
}

// Anak yang hanya melempar error pada render pertama (simulasi crash transient).
let shouldThrowOnce = true;
function ThrowOnce(): ReactNode {
  if (shouldThrowOnce) {
    throw new Error('throw-once');
  }
  return <text>Aman Setelah Reset</text>;
}

test('ErrorBoundary menampilkan children saat tidak ada error', async () => {
  render(
    <ErrorBoundary>
      <text>Aman</text>
    </ErrorBoundary>,
  );

  const { findByText } = getQueriesForElement(elementTree.root!);
  expect(await findByText('Aman')).toBeInTheDocument();
  cleanup();
});

describe('ErrorBoundary fallback', () => {
  test('anak throw -> fallback muncul, tanpa blank screen', async () => {
    const onReset = vi.fn();
    const onGoHome = vi.fn();

    render(
      <ErrorBoundary onReset={onReset} onGoHome={onGoHome}>
        <Boom />
      </ErrorBoundary>,
    );

    const { findByText } = getQueriesForElement(elementTree.root!);
    expect(await findByText('Ups, Ada yang Salah')).toBeInTheDocument();
    expect(await findByText('Muat Ulang Layar')).toBeInTheDocument();
    expect(await findByText('Kembali ke Home')).toBeInTheDocument();
    cleanup();
  });

  test('tombol Muat Ulang Layar memanggil handler onReset', async () => {
    const onReset = vi.fn();

    render(
      <ErrorBoundary onReset={onReset}>
        <Boom />
      </ErrorBoundary>,
    );

    const { findByText } = getQueriesForElement(elementTree.root!);
    const resetButton = await findByText('Muat Ulang Layar');
    fireEvent.tap(resetButton);

    expect(onReset).toBeCalledTimes(1);
    cleanup();
  });

  test('tombol Kembali ke Home memanggil onGoHome dan membersihkan fallback', async () => {
    const onGoHome = vi.fn();
    shouldThrowOnce = true;

    render(
      <ErrorBoundary onGoHome={onGoHome}>
        <ThrowOnce />
      </ErrorBoundary>,
    );

    const { findByText, queryByText } = getQueriesForElement(elementTree.root!);
    expect(await findByText('Ups, Ada yang Salah')).toBeInTheDocument();

    shouldThrowOnce = false;
    fireEvent.tap(await findByText('Kembali ke Home'));

    expect(onGoHome).toBeCalledTimes(1);
    expect(await findByText('Aman Setelah Reset')).toBeInTheDocument();
    expect(queryByText('Ups, Ada yang Salah')).not.toBeInTheDocument();
    cleanup();
  });
});
