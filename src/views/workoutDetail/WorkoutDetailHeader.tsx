// Fit Flow — Header WorkoutDetail: kembali <, menu ⋯, opsi Hapus untuk custom.

export interface WorkoutDetailHeaderProps {
  isCustom: boolean;
  onBack: () => void;
  onDelete?: () => void;
}

export function WorkoutDetailHeader(props: WorkoutDetailHeaderProps) {
  const { isCustom, onBack, onDelete } = props;
  const showDelete = isCustom && onDelete !== undefined;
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
        {showDelete && (
          <view
            className="wdetail__menu-item"
            data-testid="detail-delete"
            bindtap={onDelete}
          >
            <text className="wdetail__menu-text">Hapus</text>
          </view>
        )}
        <view className="wdetail__icon-btn" data-testid="detail-menu">
          <text className="wdetail__icon-symbol">⋯</text>
        </view>
      </view>
    </view>
  );
}
