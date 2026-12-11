// Fit Flow — Header WorkoutDetail: kembali <, aksi kontekstual (Ubah/Salin) + Hapus custom.

export interface WorkoutDetailHeaderProps {
  isCustom: boolean;
  onBack: () => void;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onDelete?: () => void;
}

export function WorkoutDetailHeader(props: WorkoutDetailHeaderProps) {
  const { isCustom, onBack, onEdit, onDuplicate, onDelete } = props;
  const showDelete = isCustom && onDelete !== undefined;
  const actionHandler = isCustom ? onEdit : onDuplicate;
  const actionLabel = isCustom ? '✎ Ubah' : '⧉ Salin';
  const showAction = actionHandler !== undefined;
  return (
    <view className="wdetail__header">
      <view
        className="wdetail__icon-btn"
        data-testid="detail-back"
        bindtap={onBack}
      >
        <text className="wdetail__icon-symbol">‹</text>
      </view>
      <view className="wdetail__header-actions">
        {showAction && (
          <view
            className="wdetail__menu-item"
            data-testid="detail-action"
            bindtap={actionHandler}
          >
            <text className="wdetail__menu-text">{actionLabel}</text>
          </view>
        )}
        {showDelete && (
          <view
            className="wdetail__menu-item"
            data-testid="detail-delete"
            bindtap={onDelete}
          >
            <text className="wdetail__menu-text">Hapus</text>
          </view>
        )}
      </view>
    </view>
  );
}
