// Fit Flow — Switch berbasis `view bindtap` (pengganti lynx-ui Switch yang tak
// merespons tap di device). Track + thumb dari view; warna via token semantik.

import './AppSwitch.css';

export interface AppSwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}

export function AppSwitch(props: AppSwitchProps) {
  const { checked, onChange, disabled = false } = props;
  const track = checked ? 'app-switch__track app-switch__track--on' : 'app-switch__track';
  const thumb = checked ? 'app-switch__thumb app-switch__thumb--on' : 'app-switch__thumb';
  const handleTap = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };
  return (
    <view className="app-switch" data-testid="app-switch" bindtap={handleTap}>
      <view className={track}>
        <view className={thumb} />
      </view>
    </view>
  );
}
