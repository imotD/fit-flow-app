// Fit Flow — Banner "Lanjutkan Latihan" kondisional (DESIGN v1.0 §4).
// Muncul hanya jika draft non-null; tombol Buang + Lanjutkan.

import type { DraftSummary } from '../../data/mockViews.js';

import './hero.css';

export interface DraftBannerProps {
  draft: DraftSummary;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
}

export function DraftBanner(props: DraftBannerProps) {
  const { draft, onResumeDraft, onDiscardDraft } = props;
  return (
    <view className="draft-banner" data-testid="home-draft-banner">
      <view className="draft-banner__col">
        <text className="draft-banner__title">{`Lanjutkan ${draft.workoutName}`}</text>
        <text className="draft-banner__sub">
          {`${draft.setsDone} dari ${draft.setsTotal} set tuntas`}
        </text>
      </view>
      <view className="draft-banner__actions">
        <view
          className="draft-banner__discard"
          data-testid="draft-discard"
          bindtap={onDiscardDraft}
        >
          <text className="draft-banner__discard-text">Buang</text>
        </view>
        <view
          className="draft-banner__resume"
          data-testid="draft-resume"
          bindtap={onResumeDraft}
        >
          <text className="draft-banner__resume-text">Lanjutkan</text>
        </view>
      </view>
    </view>
  );
}
