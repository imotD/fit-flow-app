import '@testing-library/jest-dom';
import { describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';

import { BlindTapOverlay } from '../BlindTapOverlay.js';

describe('BlindTapOverlay', () => {
  test('tap overlay memanggil onTap', () => {
    const onTap = vi.fn();
    const { getByTestId } = render(<BlindTapOverlay onTap={onTap} />);

    fireEvent.tap(getByTestId('blind-tap-overlay') as HTMLElement);

    expect(onTap).toBeCalledTimes(1);
    cleanup();
  });

  test('disabled: tap tidak memanggil onTap', () => {
    const onTap = vi.fn();
    const { getByTestId } = render(<BlindTapOverlay onTap={onTap} disabled />);

    fireEvent.tap(getByTestId('blind-tap-overlay') as HTMLElement);

    expect(onTap).not.toBeCalled();
    cleanup();
  });
});
