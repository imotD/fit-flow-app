// Fit Flow — Blind-Tap Overlay untuk Pause/Resume (DESIGN v1.0 §3).
//
// ATURAN SIBLING (AGENTS.md / SPEC v1.0 §3): di ReactLynx `catchtap` TIDAK
// memblokir event bubbling ke `bindtap` parent. Karena itu komponen ini wajib
// dirender sebagai ELEMEN SIBLING layar penuh (z-index: 10), BUKAN wrapper.
// DILARANG KERAS membungkus tombol aksi (Pause/WeightStepper) di dalamnya —
// seluruh kontainer tombol interaktif harus sibling terpisah z-index: 20.

import './BlindTapOverlay.css';

export interface BlindTapOverlayProps {
  onTap: () => void;
  disabled?: boolean;
}

export function BlindTapOverlay(props: BlindTapOverlayProps) {
  const { onTap, disabled = false } = props;
  return (
    <view
      data-testid="blind-tap-overlay"
      className="blind-tap-overlay"
      bindtap={() => {
        if (!disabled) {
          onTap();
        }
      }}
    />
  );
}
