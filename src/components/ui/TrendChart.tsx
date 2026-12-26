import React, { useEffect, useId, useMemo } from 'react';
import { View, StyleSheet, ViewStyle, Animated as RNAnimated } from 'react-native';
import Svg, {
  Path,
  Line,
  Rect,
  Circle,
  Defs,
  LinearGradient,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { useTheme } from '~/theme/ThemeContext';
import { motion, radius, typography } from '~/theme';
import { useReducedMotion } from '~/hooks/useReducedMotion';
import { Text } from './Text';
import type { ParameterLimits } from '~/types/measurement';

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
  /** Exibe rótulos do eixo X (amostrados, no máximo 5). */
  showLabels?: boolean;
  /** Exibe pontos sobre a linha (amostrados em séries longas). */
  showPoints?: boolean;
  /** Faixa de referência ideal: desenha banda e/ou linha de limite no gráfico. */
  limits?: ParameterLimits;
  /** Reserva espaço à esquerda e exibe rótulos de escala do eixo Y. */
  showAxis?: boolean;
  /** Título exibido ao lado do eixo Y (ex.: unidade de medida). */
  yAxisTitle?: string;
  /** Título exibido abaixo do eixo X (ex.: "Período"). */
  xAxisTitle?: string;
  /** Formata valores da escala e da leitura acessível. */
  formatValue?: (value: number) => string;
  /** Amplitude mínima do eixo Y, para não amplificar variações pequenas. */
  minSpan?: number;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

const CHART_INSET = 8;
const AXIS_WIDTH = 38;
const MAX_X_LABELS = 5;
const MAX_DOTS = 30;
const MIN_TICK_GAP = 16;
const AnimatedSvgPath = RNAnimated.createAnimatedComponent(Path);
const AnimatedCircle = RNAnimated.createAnimatedComponent(Circle);

/** Amostra índices distribuídos incluindo sempre o primeiro e o último. */
function sampleIndices(length: number, max: number): number[] {
  if (length <= max) return Array.from({ length }, (_, i) => i);
  return Array.from({ length: max }, (_, i) => Math.round((i * (length - 1)) / (max - 1)));
}

export function TrendChart({
  data,
  width = 320,
  height = 120,
  color,
  strokeWidth = 2,
  showLabels = true,
  showPoints = true,
  limits,
  showAxis = false,
  yAxisTitle,
  xAxisTitle,
  formatValue,
  minSpan,
  accessibilityLabel,
  style,
}: TrendChartProps) {
  const { colors, isDark } = useTheme();
  const reduced = useReducedMotion();
  const rawId = useId();
  const gradientId = `areaGrad-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const drawProgress = useMemo(() => new RNAnimated.Value(0), []);
  const fade = useMemo(() => new RNAnimated.Value(0), []);

  const chartColor = color || (isDark ? colors.primary : colors.primaryDark);
  const fmt = formatValue ?? ((v: number) => String(Math.round(v * 100) / 100));
  const axisWidth = showAxis ? AXIS_WIDTH : 0;
  const svgWidth = Math.max(width - axisWidth, 80);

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
    const padBottom = showLabels ? (xAxisTitle ? 36 : 24) : pad;
    const plotTop = 10;
    const plotBottom = height - padBottom;
    const plotHeight = Math.max(plotBottom - plotTop, 16);

    const values = data.map((d) => d.value);
    const bandMin = limits?.warningMin;
    const bandMax = limits?.warningMax;
    const hasBand = bandMin !== undefined && bandMax !== undefined && bandMax > bandMin;

    let domainMin = Math.min(...values, bandMin ?? Infinity, bandMax ?? Infinity);
    let domainMax = Math.max(...values, bandMin ?? -Infinity, bandMax ?? -Infinity);
    const fallbackSpan = Math.max(Math.abs(domainMax), 1) * 0.05;
    const span = Math.max(domainMax - domainMin, minSpan ?? 0, fallbackSpan);
    const center = (domainMin + domainMax) / 2;
    const margin = span * 0.1;
    domainMin = center - span / 2 - margin;
    domainMax = center + span / 2 + margin;
    const domainSpan = domainMax - domainMin;

    const yFor = (value: number) => plotTop + ((domainMax - value) / domainSpan) * plotHeight;
    const stepX = (svgWidth - pad * 2) / (data.length - 1);

    const points = data.map((d, i) => ({
      x: pad + i * stepX,
      y: yFor(d.value),
    }));

    const linePath = points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');

    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${plotBottom.toFixed(
      1
    )} L ${points[0].x.toFixed(1)} ${plotBottom.toFixed(1)} Z`;

    let pathLength = 0;
    for (let i = 1; i < points.length; i++) {
      pathLength += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }

    // Rótulos de escala: extremos do domínio + limites da faixa, sem sobreposição.
    const tickCandidates = [
      { value: domainMax, y: yFor(domainMax) },
      ...(bandMax !== undefined ? [{ value: bandMax, y: yFor(bandMax) }] : []),
      ...(bandMin !== undefined ? [{ value: bandMin, y: yFor(bandMin) }] : []),
      { value: domainMin, y: yFor(domainMin) },
    ].sort((a, b) => a.y - b.y);
    const yTicks: { value: number; y: number }[] = [];
    for (const tick of tickCandidates) {
      if (yTicks.every((t) => Math.abs(t.y - tick.y) >= MIN_TICK_GAP)) {
        yTicks.push(tick);
      }
    }

    return {
      points,
      linePath,
      areaPath,
      pathLength,
      yTicks,
      yFor,
      bandMin,
      bandMax,
      hasBand,
      plotTop,
      plotBottom,
      labelIndices: sampleIndices(data.length, Math.min(MAX_X_LABELS, data.length)),
      dotIndices: showPoints ? sampleIndices(data.length, MAX_DOTS) : [],
    };
  }, [data, height, limits, minSpan, showLabels, showPoints, svgWidth]);

  const bandDescription = geometry?.hasBand
    ? `, faixa ideal de ${fmt(geometry.bandMin as number)} a ${fmt(geometry.bandMax as number)}`
    : geometry?.bandMax !== undefined
      ? `, limite máximo ideal de ${fmt(geometry.bandMax)}`
      : geometry?.bandMin !== undefined
        ? `, limite mínimo ideal de ${fmt(geometry.bandMin)}`
        : '';

  const resolvedLabel =
    accessibilityLabel ??
    (geometry
      ? `Gráfico com ${data.length} pontos, de ${fmt(data[0].value)} a ${fmt(
          data[data.length - 1].value
        )}${bandDescription}`
      : undefined);

  if (!geometry) {
    return (
      <View
        style={[styles.empty, { backgroundColor: colors.surfaceSecondary }, style]}
        accessibilityLabel={resolvedLabel}
      >
        <Svg width={svgWidth} height={height}>
          <Line
            x1={CHART_INSET}
            y1={height - 20}
            x2={svgWidth - CHART_INSET}
            y2={height - 20}
            stroke={colors.borderStrong}
            strokeDasharray="4 4"
            strokeWidth={1.5}
          />
        </Svg>
      </View>
    );
  }

  const {
    points,
    linePath,
    areaPath,
    pathLength,
    yTicks,
    yFor,
    bandMin,
    bandMax,
    hasBand,
    plotTop,
    plotBottom,
    labelIndices,
    dotIndices,
  } = geometry;
  const dashOffset = drawProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [pathLength, 0],
  });

  return (
    <View style={[styles.container, style]}>
      {showAxis ? (
        <View style={[styles.axis, { width: axisWidth, height }]} pointerEvents="none">
          {yTicks.map((tick) => (
            <Text
              key={`ytick-${tick.value}`}
              variant="caption"
              color={colors.textMuted}
              numberOfLines={1}
              style={[styles.axisTick, { top: tick.y - 8 }]}
            >
              {fmt(tick.value)}
            </Text>
          ))}
          {yAxisTitle ? (
            <Text
              variant="caption"
              color={colors.textMuted}
              numberOfLines={1}
              style={[styles.axisTitle, { top: plotTop + (plotBottom - plotTop) / 2 - 8 }]}
            >
              {yAxisTitle}
            </Text>
          ) : null}
        </View>
      ) : null}
      <Svg width={svgWidth} height={height} accessibilityLabel={resolvedLabel}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={chartColor} stopOpacity={0.3} />
            <Stop offset="1" stopColor={chartColor} stopOpacity={0.02} />
          </LinearGradient>
        </Defs>

        {/* Grid horizontal fixo: linhas tracejadas dividindo a área do plot em partes iguais */}
        {[0.2, 0.4, 0.6, 0.8].map((ratio, i) => (
          <Line
            key={`grid-h-fixed-${i}`}
            x1={CHART_INSET}
            y1={plotTop + (plotBottom - plotTop) * ratio}
            x2={svgWidth - CHART_INSET}
            y2={plotTop + (plotBottom - plotTop) * ratio}
            stroke={colors.borderSubtle}
            strokeDasharray="2 2"
            strokeWidth={1}
            pointerEvents="none"
          />
        ))}

        {/* Grid vertical fixo: linhas tracejadas dividindo a largura do plot em partes iguais */}
        {[0.2, 0.4, 0.6, 0.8].map((ratio, i) => (
          <Line
            key={`grid-v-fixed-${i}`}
            x1={CHART_INSET + (svgWidth - CHART_INSET * 2) * ratio}
            y1={plotTop}
            x2={CHART_INSET + (svgWidth - CHART_INSET * 2) * ratio}
            y2={plotBottom}
            stroke={colors.borderSubtle}
            strokeDasharray="2 2"
            strokeWidth={1}
            pointerEvents="none"
          />
        ))}

        {hasBand ? (
          <Rect
            x={CHART_INSET}
            y={yFor(bandMax as number)}
            width={svgWidth - CHART_INSET * 2}
            height={Math.max(yFor(bandMin as number) - yFor(bandMax as number), 0)}
            fill={colors.successBg}
          />
        ) : null}

        {bandMax !== undefined ? (
          <Line
            x1={CHART_INSET}
            y1={yFor(bandMax)}
            x2={svgWidth - CHART_INSET}
            y2={yFor(bandMax)}
            stroke={colors.borderStrong}
            strokeDasharray="4 4"
            strokeWidth={1}
          />
        ) : null}
        {bandMin !== undefined ? (
          <Line
            x1={CHART_INSET}
            y1={yFor(bandMin)}
            x2={svgWidth - CHART_INSET}
            y2={yFor(bandMin)}
            stroke={colors.borderStrong}
            strokeDasharray="4 4"
            strokeWidth={1}
          />
        ) : null}

        <AnimatedSvgPath d={areaPath} fill={`url(#${gradientId})`} opacity={fade} />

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

        {dotIndices.map((i) => (
          <AnimatedCircle
            key={`dot-${i}`}
            cx={points[i].x}
            cy={points[i].y}
            r={2.5}
            fill={chartColor}
            opacity={fade}
          />
        ))}

        {showLabels
          ? labelIndices.map((i, position) => (
              <SvgText
                key={`label-${i}`}
                x={Math.min(Math.max(points[i].x, CHART_INSET), svgWidth - CHART_INSET)}
                y={height - 10}
                fill={colors.textMuted}
                fontSize={typography.sizes.xs}
                textAnchor={
                  position === 0 ? 'start' : position === labelIndices.length - 1 ? 'end' : 'middle'
                }
              >
                {data[i].label}
              </SvgText>
            ))
          : null}

        {xAxisTitle ? (
          <SvgText
            key="x-axis-title"
            x={svgWidth / 2}
            y={height - 2}
            fill={colors.textMuted}
            fontSize={typography.sizes.xs}
            textAnchor="middle"
          >
            {xAxisTitle}
          </SvgText>
        ) : null}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  axis: {
    position: 'relative',
    paddingRight: 4,
    justifyContent: 'center',
  },
  axisTick: {
    position: 'absolute',
    right: 4,
    textAlign: 'right',
  },
  axisTitle: {
    position: 'absolute',
    right: 4,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  empty: {
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
