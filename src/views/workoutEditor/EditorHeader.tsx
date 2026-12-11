// Fit Flow — Header editor: kembali < dan judul (Simpan hanya di footer).

import './workoutEditor.css';

export interface EditorHeaderProps {
  onBack: () => void;
}

export function EditorHeader(props: EditorHeaderProps) {
  const { onBack } = props;
  return (
    <view className="editor__header">
      <view className="editor__icon-btn" data-testid="editor-back" bindtap={onBack}>
        <text className="editor__icon-symbol">‹</text>
      </view>
      <text className="editor__header-title">Ubah Workout</text>
    </view>
  );
}
