// Fit Flow — Header Beranda: tanggal + sapaan + avatar inisial (DESIGN §4).

export interface HomeHeaderProps {
  todayLabel: string;
  greetingName: string;
  initials: string;
}

export function HomeHeader(props: HomeHeaderProps) {
  const { todayLabel, greetingName, initials } = props;
  return (
    <view className="home__header">
      <view className="home__header-col">
        <text className="home__date">{todayLabel}</text>
        <text className="home__greeting">{`Halo, ${greetingName}`}</text>
      </view>
      <view className="home__avatar">
        <text className="home__avatar-initial">{initials}</text>
      </view>
    </view>
  );
}
