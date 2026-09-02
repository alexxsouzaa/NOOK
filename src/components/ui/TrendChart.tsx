import React, { useEffect, useMemo } from 'react';
import { View, StyleSheet, ViewStyle, Animated as RNAnimated } from 'react-native';
import Svg, {
  Path,
  Line,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { motion, radius } from '../../theme';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface TrendPoint {
  value: number;
  label: string;
}

interface TrendChartProps {
  data: TrendPoint[];
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
  showLabels?: boolean;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

const CHART_INSET = 8;
const AnimatedSvgPath = RNAnimated.createAnimatedComponent(Path);
const AnimatedCircle = RNAnimated.createAnimatedComponent(Circle);

export function TrendChart({
  data,
  width = 320,
  height = 120,
  color,
  strokeWidth = 2,
  showLabels = true,
  accessibilityLabel,
  style,
}: TrendChartProps) {
  const { colors, isDark } = useTheme();
  const reduced = useReducedMotion();
  const drawProgress = useMemo(() => new RNAnimated.Value(0), []);
  const fade = useMemo(() => new RNAnimated.Value(0), []);

  const chartColor = color || (isDark ? colors.primary : colors.primaryDark);

  useEffect(() => {
    drawProgress.setValue(0);
    fade.setValue(0);
    if (reduced) {
      fade.setValue(1);
      drawProgress.setValue(1);
      return;
    }
    RNAnimated.parallel([
      RNAnimated.timing(drawProgress, {
        toValue: 1,
        duration: motion.duration.slower,
        easing: motion.easing.standard,
        useNativeDriver: true,
      }),
      RNAnimated.timing(fade, {
        toValue: 1,
        duration: motion.duration.slow,
        easing: motion.easing.inOut,
        useNativeDriver: true,
      }),
    ]).start();
  }, [data, drawProgress, fade, reduced]);

  const geometry = useMemo(() => {
    if (!data || data.length < 2) return null;

    const pad = CHART_INSET;
    const padBottom = showLabels ? 20 : pad;
    const minValue = Math.min(...data.map((d) => d.value));
    const maxValue = Math.max(...data.map((d) => d.value));
    const range = maxValue - minValue || 1;
    const usableH = height - pad - padBottom;
    const stepX = (width - pad * 2) / (data.length - 1);

    const points = data.map((d, i) => {
      const x = pad + i * stepX;
      const y = usableH - ((d.value - minValue) / range) * usableH + pad * 0.5;
      return { x, y };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const baseline = height - pad;
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseline.toFixed(
      1
    )} L ${points[0].x.toFixed(1)} ${baseline.toFixed(1)} Z`;

    let pathLength = 0;
    for (let i = 1; i < points.length; i++) {
      pathLength += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }

    return { points, linePath, areaPath, pathLength };
  }, [data, width, height, showLabels]);

  if (!geometry) {
    return (
      <View
        style={[styles.empty, { backgroundColor: colors.surfaceSecondary }, style]}
        accessibilityLabel={accessibilityLabel}
      >
        <Svg width={width} height={height}>
          <Line
            x1={CHART_INSET}
            y1={height - 20}
            x2={width - CHART_INSET}
            y2={height - 20}
            stroke={colors.border}
            strokeDasharray="4 4"
            strokeWidth={1.5}
          />
        </Svg>
      </View>
    );
  }

  const { points, linePath, areaPath, pathLength } = geometry;
  const dashOffset = drawProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [pathLength, 0],
  });

  return (
    <View style={[styles.container, style]}>
      <Svg width={width} height={height} accessibilityLabel={accessibilityLabel}>
        <Defs>
          <LinearGradient
            id={`areaGrad-${chartColor.replace('#', '')}`}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <Stop offset="0" stopColor={chartColor} stopOpacity={0.3} />
            <Stop offset="1" stopColor={chartColor} stopOpacity={0.02} />
          </LinearGradient>
        </Defs>

        <AnimatedSvgPath
          d={areaPath}
          fill={`url(#areaGrad-${chartColor.replace('#', '')})`}
          opacity={fade}
        />

        <AnimatedSvgPath
          d={linePath}
          stroke={chartColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
        />

        {showLabels && (
          <>
            {points.map((p, i) => (
              <AnimatedCircle
                key={`dot-${i}`}
                cx={p.x}
                cy={p.y}
                r={2.5}
                fill={chartColor}
                opacity={fade}
              />
            ))}
          </>
        )}

        {showLabels && (
          <>
            {points.map((p, i) => (
              <SvgText
                key={`label-${i}`}
                x={p.x}
                y={height - 4}
                fill={colors.textMuted}
                fontSize={9}
                textAnchor="middle"
              >
                {data[i].label}
              </SvgText>
            ))}
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  empty: {
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
