// Fit Flow — Global Error Boundary (SPEC v1.0 §9, PBI-0.5).
// Class component ReactLynx: layar pemulihan, tanpa blank screen.

import { Component } from '@lynx-js/react';
import type { ErrorInfo, ReactNode } from 'react';

import './ErrorBoundary.css';

export interface ErrorBoundaryProps {
  children: ReactNode;
  /** Dipanggil saat tombol "Muat Ulang Layar"; parent bump key untuk remount. */
  onReset?: () => void;
  /** Jika disediakan, tampilkan tombol "Kembali ke Home". */
  onGoHome?: () => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Efek samping hanya log; pemulihan tetap via fallback UI.
    console.error('[FitFlow] Runtime render error:', error, info.componentStack);
  }

  private handleReset = (): void => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  private handleGoHome = (): void => {
    this.setState({ error: null });
    this.props.onGoHome?.();
  };

  override render(): ReactNode {
    if (this.state.error === null) {
      return this.props.children;
    }
    return (
      <view className="error-boundary">
        <text className="error-boundary__title">Ups, Ada yang Salah</text>
        <text className="error-boundary__message">
          Layar gagal dimuat karena error tak terduga. Coba muat ulang layar
          ini atau kembali ke Home.
        </text>
        <view className="error-boundary__actions">
          <text
            className="error-boundary__button error-boundary__button--primary"
            bindtap={this.handleReset}
          >
            Muat Ulang Layar
          </text>
          {this.props.onGoHome != null && (
            <text
              className="error-boundary__button"
              bindtap={this.handleGoHome}
            >
              Kembali ke Home
            </text>
          )}
        </view>
      </view>
    );
  }
}
