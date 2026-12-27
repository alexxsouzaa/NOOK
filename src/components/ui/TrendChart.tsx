import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated as RNAnimated,
  Pressable,
} from 'react-native';
import Svg, {
  Path,
  Line,
  Rect,
  Circle,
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
  /** Unidade de medida exibida junto ao valor no pop-up (ex.: "°C", "ppm"). */
  unit?: string;
  /** Amplitude mínima do eixo Y, para não amplificar variações pequenas. */
  minSpan?: number;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

const CHART_INSET = 8;
const AXIS_WIDTH = 42;
const MAX_X_LABELS = 5;
const MAX_DOTS = 30;
const MIN_TICK_GAP = 16;
const TOUCH_RADIUS = 14;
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
  unit,
  formatValue,
  minSpan,
  accessibilityLabel,
  style,
}: TrendChartProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const drawProgress = useMemo(() => new RNAnimated.Value(0), []);
  const fade = useMemo(() => new RNAnimated.Value(0), []);

  const chartColor = color || colors.primary;
  const fmt = formatValue ?? ((v: number) => String(Math.round(v * 100) / 100));
  const svgWidth = Math.max(width, 80);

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

    const left = showAxis ? AXIS_WIDTH : CHART_INSET;
    const right = CHART_INSET;
    const padBottom = showLabels ? (xAxisTitle ? 36 : 24) : CHART_INSET;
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
    const stepX = (svgWidth - left - right) / (data.length - 1);

    const points = data.map((d, i) => ({
      x: left + i * stepX,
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

    // Rótulos de escala: máx, centro e mín do domínio + limites da faixa, sem sobreposição.
    const tickCandidates = [
      { value: domainMax, y: yFor(domainMax) },
      ...(bandMax !== undefined ? [{ value: bandMax, y: yFor(bandMax) }] : []),
      { value: center, y: yFor(center) },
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
      left,
      right,
      yFor,
      bandMin,
      bandMax,
      hasBand,
      plotTop,
      plotBottom,
      labelIndices: sampleIndices(data.length, Math.min(MAX_X_LABELS, data.length)),
      dotIndices: showPoints ? sampleIndices(data.length, MAX_DOTS) : [],
    };
  }, [data, height, limits, minSpan, showAxis, showLabels, showPoints, svgWidth]);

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
            x1={showAxis ? AXIS_WIDTH : CHART_INSET}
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
    left,
    right,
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
  const selectedPoint = selectedIndex !== null ? points[selectedIndex] : null;
  const selectedData = selectedIndex !== null ? data[selectedIndex] : null;

  return (
    <View style={[styles.container, style, { position: 'relative' }]}>
      <Svg width={svgWidth} height={height} accessibilityLabel={resolvedLabel}>

        {/* Ticks do eixo Y na gutter reservada à esquerda do gráfico */}
        {showAxis &&
          yTicks.map((tick) => (
            <SvgText
              key={`ytick-${tick.value}`}
              x={left - 6}
              y={tick.y + 4}
              fill={colors.textMuted}
              fontSize={typography.sizes['2xs']}
              textAnchor="end"
            >
              {fmt(tick.value)}
            </SvgText>
          ))}
        {showAxis && yAxisTitle ? (
          <SvgText
            key="y-axis-title"
            x={10}
            y={plotTop + (plotBottom - plotTop) / 2}
            fill={colors.textMuted}
            fontSize={typography.sizes['2xs']}
            textAnchor="middle"
            transform={`rotate(-90 10, ${plotTop + (plotBottom - plotTop) / 2})`}
          >
            {yAxisTitle}
          </SvgText>
        ) : null}

        {/* Linha vertical do ponto selecionado */}
        {selectedIndex !== null && selectedPoint ? (
          <Line
            x1={selectedPoint.x}
            y1={plotTop}
            x2={selectedPoint.x}
            y2={plotBottom}
            stroke={chartColor}
            strokeDasharray="4 4"
            strokeWidth={1}
            pointerEvents="none"
          />
        ) : null}

        {/* Grid fixo quadrado: mesmo espaçamento em ambas direções, independente do período */}
        {(() => {
          const plotWidth = svgWidth - left - right;
          const plotHeight = plotBottom - plotTop;
          // Tamanho da célula baseado na menor dimensão para manter proporção quadrada
          const cellSize = Math.min(plotWidth, plotHeight) / 4;
          const hCount = Math.floor(plotHeight / cellSize);
          const vCount = Math.floor(plotWidth / cellSize);
          const hStep = plotHeight / (hCount + 1);
          const vStep = plotWidth / (vCount + 1);

          const hLines = [];
          for (let i = 1; i <= hCount; i++) {
            hLines.push(
              <Line
                key={`grid-h-${i}`}
                x1={left}
                y1={plotTop + hStep * i}
                x2={svgWidth - right}
                y2={plotTop + hStep * i}
                stroke={colors.borderSubtle}
                strokeDasharray="2 2"
                strokeWidth={1}
                pointerEvents="none"
              />
            );
          }

          const vLines = [];
          for (let i = 1; i <= vCount; i++) {
            vLines.push(
              <Line
                key={`grid-v-${i}`}
                x1={left + vStep * i}
                y1={plotTop}
                x2={left + vStep * i}
                y2={plotBottom}
                stroke={colors.borderSubtle}
                strokeDasharray="2 2"
                strokeWidth={1}
                pointerEvents="none"
              />
            );
          }

          return [...hLines, ...vLines];
        })()}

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
          ? data.map((d, i) => (
              <SvgText
                key={`label-${i}`}
                x={Math.min(Math.max(points[i].x, left), svgWidth - right)}
                y={height - 10}
                fill={colors.textMuted}
                fontSize={typography.sizes['2xs']}
                textAnchor="middle"
                dy={0.3}
              >
                {d.label}
              </SvgText>
            ))
          : null}

        {xAxisTitle ? (
          <SvgText
            key="x-axis-title"
            x={svgWidth / 2}
            y={height - 2}
            fill={colors.textMuted}
            fontSize={typography.sizes['2xs']}
            textAnchor="middle"
          >
            {xAxisTitle}
          </SvgText>
        ) : null}
      </Svg>

      {/* Áreas de toque sobre cada ponto (sobrepostas ao SVG) */}
      {dotIndices.map((i) => (
        <Pressable
          key={`pressable-${i}`}
          onPress={() => setSelectedIndex(i)}
          style={[
            styles.touchArea,
            {
              left: points[i].x - TOUCH_RADIUS,
              top: points[i].y - TOUCH_RADIUS,
            },
          ]}
          hitSlop={TOUCH_RADIUS}
          accessibilityRole="button"
          accessibilityLabel={`Valor: ${fmt(data[i].value)} em ${data[i].label}`}
        />
      ))}

      {/* Pop-up com a informação do ponto selecionado */}
      {selectedIndex !== null && selectedPoint && selectedData ? (
        <View
          style={[
            styles.tooltip,
            {
              left: Math.min(
                Math.max(selectedPoint.x, 0),
                svgWidth - 80
              ),
              top: selectedPoint.y - 36,
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              shadowColor: colors.textFaint,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 4,
              elevation: 4,
            },
          ]}
        >
          <View style={styles.tooltipBody}>
            <Text variant="label" color={colors.textPrimary} style={styles.tooltipValue}>
              {fmt(selectedData.value)} {unit ?? ''}
            </Text>
            <Text variant="caption" color={colors.textMuted} style={styles.tooltipLabel}>
              {selectedData.label}
            </Text>
          </View>
        </View>
      ) : null}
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
  touchArea: {
    position: 'absolute',
    width: TOUCH_RADIUS * 2,
    height: TOUCH_RADIUS * 2,
  },
  tooltip: {
    position: 'absolute',
    width: 72,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    zIndex: 10,
  },
  tooltipBody: {
    alignItems: 'center',
  },
  tooltipLabel: {
    fontSize: typography.sizes['2xs'],
    marginBottom: 2,
  },
  tooltipValue: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },
});
