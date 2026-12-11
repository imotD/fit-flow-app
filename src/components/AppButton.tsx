// Fit Flow — Tombol dasar berbasis `view bindtap` (pengganti lynx-ui Button yang
// tak merespons tap di device). Presentational: className passthrough + disabled.

import './AppButton.css';

export interface AppButtonProps {
  className?: string;
  disabled?: boolean;
  testId?: string;
  onClick?: () => void;
  children?: React.ReactNode;
}

export function AppButton(props: AppButtonProps) {
  const { className, disabled = false, testId, onClick, children } = props;
  const classes = className ? `app-btn ${className}` : 'app-btn';
  const handleTap = () => {
    if (!disabled && onClick !== undefined) {
      onClick();
    }
  };
  return (
    <view
      className={classes}
      data-testid={testId}
      bindtap={handleTap}
    >
      {children}
    </view>
  );
}
