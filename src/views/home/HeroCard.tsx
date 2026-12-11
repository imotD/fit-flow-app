// Fit Flow — Hero Card ungu: CTA pilih workout + hitungan sesi minggu ini.
// Brand "Fit Flow" dipertahankan agar App.test tetap lulus.

import { ProgressRing } from '../../components/ProgressRing.js';

import './hero.css';

export interface HeroCardProps {
  weeklyDone: number;
  weeklyTarget: number;
}

function motivation(done: number, target: number): string {
  const left = target - done;
  if (left <= 0) {
    return 'Target minggu ini tuntas. Mantap!';
  }
  return `Tinggal ${left} sesi lagi. Gas!`;
}

export function HeroCard(props: HeroCardProps) {
  const { weeklyDone, weeklyTarget } = props;
  const percent = weeklyTarget <= 0 ? 0 : (weeklyDone / weeklyTarget) * 100;
  return (
    <view
      className="hero"
      data-testid="home-hero"
    >
      <view className="hero__col">
        <text className="hero__brand">Fit Flow</text>
        <text className="hero__label hero__label--cta">Pilih workout untuk mulai</text>
        <text className="hero__value" data-testid="home-hero-count">
          {`${weeklyDone} dari ${weeklyTarget} sesi minggu ini · atur di Pengaturan`}
        </text>
        <text className="hero__sub">{motivation(weeklyDone, weeklyTarget)}</text>
      </view>
      <ProgressRing percent={percent} />
    </view>
  );
}
