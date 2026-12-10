// Fit Flow — Grafik batang bulanan CSS (DESIGN v1.0 §4 Progres Beban).
// Batang terakhir disorot --brand-primary; sisanya --brand-surface.

import './BarChart.css';

export interface BarChartProps {
  values: number[];
  labels: string[];
  height?: number;
  testId?: string;
}

const CHART_HEIGHT = 96;

export function BarChart(props: BarChartProps) {
  const { values, labels, height = CHART_HEIGHT, testId } = props;
  const max = Math.max(...values, 1);
  const last = values.length - 1;
  return (
    <view className="bar-chart" data-testid={testId}>
      <view className="bar-chart__row" style={{ height: `${height}px` }}>
        {values.map((value, i) => (
          <view className="bar-chart__slot" key={labels[i] ?? i}>
            <view
              className={
                i === last ? 'bar-chart__bar bar-chart__bar--active' : 'bar-chart__bar'
              }
              style={{ height: `${Math.max((value / max) * 100, 6)}%` }}
            />
          </view>
        ))}
      </view>
      <view className="bar-chart__labels">
        {labels.map((label, i) => (
          <text className="bar-chart__label" key={label ?? i}>
            {label}
          </text>
        ))}
      </view>
    </view>
  );
}
