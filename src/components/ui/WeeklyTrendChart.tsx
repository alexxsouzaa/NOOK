import React, { useState } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { Text } from './Text';
import { useTheme } from '../../theme/ThemeContext';
import type { WeeklySeries } from '../../utils/weeklySummary';

interface WeeklyTrendChartProps {
  series: WeeklySeries[];
  dayLabels: string[];
  height?: number;
  style?: StyleProp<ViewStyle>;
}

const PLOT_PADDING = 8;
const DOT_RADIUS = 3;

function buildLinePath(
  values: (number | null)[],
  xFor: (i: number) => number,
  yFor: (v: number) => number
): string {
  let d = '';
  let penDown = false;
  values.forEach((value, i) => {
    if (value === null) {
      penDown = false;
      return;
    }
    const x = xFor(i);
    const y = yFor(value);
    d += penDown ? ` L ${x} ${y}` : ` M ${x} ${y}`;
    penDown = true;
  });
  return d;
}

export function WeeklyTrendChart({
  series,
  dayLabels,
  height = 132,
  style,
}: WeeklyTrendChartProps) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const plotHeight = height - PLOT_PADDING * 2;
  const count = dayLabels.length;
  const xFor = (i: number) =>
    count <= 1 ? width / 2 : (i * (width - PLOT_PADDING * 2)) / (count - 1) + PLOT_PADDING;
  const yFor = (v: number) => PLOT_PADDING + (1 - v) * plotHeight;

  const activeSeries = series.filter((s) => s.values.some((v) => v !== null));
  const a11yLabel = `Gráfico semanal com ${activeSeries.length} parâmetro${activeSeries.length !== 1 ? 's' : ''}: ${activeSeries.map((s) => s.label).join(', ')}`;

  return (
    <View style={style} onLayout={onLayout} accessible accessibilityLabel={a11yLabel}>
      {width > 0 ? (
        <Svg width={width} height={height}>
          {[0, 0.5, 1].map((v) => {
            const y = yFor(v);
            return (
              <Line
                key={v}
                x1={PLOT_PADDING}
                y1={y}
                x2={width - PLOT_PADDING}
                y2={y}
                stroke={colors.border}
                strokeWidth={1}
              />
            );
          })}

          {activeSeries.map((s) => (
            <Path
              key={s.key}
              d={buildLinePath(s.values, xFor, yFor)}
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill="none"
            />
          ))}

          {activeSeries.map((s) =>
            s.values.map((value, i) =>
              value === null ? null : (
                <Circle
                  key={`${s.key}-${i}`}
                  cx={xFor(i)}
                  cy={yFor(value)}
                  r={DOT_RADIUS}
                  fill={s.color}
                  stroke={colors.surfaceSecondary}
                  strokeWidth={1.5}
                />
              )
            )
          )}
        </Svg>
      ) : null}

      <View style={styles.daysRow}>
        {dayLabels.map((label, i) => (
          <Text
            key={`${label}-${i}`}
            variant="caption"
            color={colors.textMuted}
            style={styles.dayLabel}
          >
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  daysRow: {
    flexDirection: 'row',
    marginTop: 2,
  },
  dayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
  },
});
