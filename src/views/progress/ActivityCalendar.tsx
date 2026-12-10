// Fit Flow — Kalender aktivitas bulanan (DESIGN v1.0 §4 Progres).
// Tanggal hari ini dilingkari --brand-primary; titik status done/partial.

import type { MonthCalendarData } from '../../data/mockCalendar.js';

import './calendar.css';

export interface ActivityCalendarProps {
  month: MonthCalendarData;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export function ActivityCalendar(props: ActivityCalendarProps) {
  const { month, onPrevMonth, onNextMonth } = props;
  return (
    <view className="progress__card" data-testid="progress-calendar">
      <view className="cal__nav">
        <view
          className="cal__arrow"
          data-testid="calendar-prev"
          bindtap={onPrevMonth}
        >
          <text className="cal__arrow-text">‹</text>
        </view>
        <text className="cal__month">{month.label}</text>
        <view
          className="cal__arrow"
          data-testid="calendar-next"
          bindtap={onNextMonth}
        >
          <text className="cal__arrow-text">›</text>
        </view>
      </view>
      <view className="cal__weekdays">
        {WEEKDAYS.map((weekday) => (
          <text className="cal__weekday" key={weekday}>
            {weekday}
          </text>
        ))}
      </view>
      <view className="cal__grid">
        {Array.from({ length: month.leadingBlanks }, (_, i) => (
          <view className="cal__cell cal__cell--blank" key={`blank-${i}`} />
        ))}
        {month.days.map((entry) => (
          <view className="cal__cell" key={entry.day}>
            <view
              className={
                entry.day === month.todayDay ? 'cal__day cal__day--today' : 'cal__day'
              }
            >
              <text className="cal__day-text">{entry.day}</text>
            </view>
            {entry.status !== null && (
              <view
                className={`cal__dot cal__dot--${entry.status}`}
                data-testid={`calendar-dot-${entry.day}`}
              />
            )}
          </view>
        ))}
      </view>
    </view>
  );
}
