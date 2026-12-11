// Fit Flow — Bottom sheet pemilih gerakan (20 dasar) untuk editor.

import type { ExerciseOption } from '../../data/mockFullscreen.js';

import './workoutEditorSheet.css';

export interface ExercisePickerSheetProps {
  options: ExerciseOption[];
  onSelect: (option: ExerciseOption) => void;
  onClose: () => void;
  onCreateCustom?: () => void;
}

export function ExercisePickerSheet(props: ExercisePickerSheetProps) {
  const { options, onSelect, onClose, onCreateCustom } = props;
  return (
    <view className="editor__sheet" data-testid="editor-sheet">
      <view className="editor__sheet-head">
        <text className="editor__sheet-title">Pilih Gerakan</text>
        <view className="editor__sheet-close" data-testid="editor-sheet-close" bindtap={onClose}>
          <text className="editor__sheet-close-text">Tutup</text>
        </view>
      </view>
      <scroll-view className="editor__sheet-list" scroll-orientation="vertical">
        <view className="editor__sheet-list-inner">
          {options.map((option) => (
            <view
              key={option.id}
              className="editor__sheet-row"
              data-testid={`editor-option-${option.id}`}
              bindtap={() => onSelect(option)}
            >
              <text className="editor__sheet-row-name">{option.name}</text>
              <text className="editor__sheet-row-add">+</text>
            </view>
          ))}
          <view
            className="editor__sheet-row editor__sheet-row--custom"
            data-testid="editor-option-custom"
            bindtap={() => onCreateCustom?.()}
          >
            <text className="editor__sheet-row-name">+ Buat Gerakan Custom</text>
          </view>
        </view>
      </scroll-view>
    </view>
  );
}
