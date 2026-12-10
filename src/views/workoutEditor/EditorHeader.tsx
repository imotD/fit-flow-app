// Fit Flow — Header editor: kembali < dan aksi Simpan.

import './workoutEditor.css';

export interface EditorHeaderProps {
  onBack: () => void;
  onSave: () => void;
}

export function EditorHeader(props: EditorHeaderProps) {
  const { onBack, onSave } = props;
  return (
    <view className="editor__header">
      <view className="editor__icon-btn" data-testid="editor-back" bindtap={onBack}>
        <text className="editor__icon-symbol">‹</text>
      </view>
      <text className="editor__header-title">Ubah Workout</text>
      <view className="editor__save" data-testid="editor-save" bindtap={onSave}>
        <text className="editor__save-text">Simpan</text>
      </view>
    </view>
  );
}
