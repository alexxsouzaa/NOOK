import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  Animated as RNAnimated,
} from 'react-native';
import Svg, { Path, Line, Circle, Text as SvgText } from 'react-native-svg';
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
  /** Faixa de referência ideal: amplia o domínio e entra na leitura acessível. */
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
const TOOLTIP_WIDTH = 88;
const TOOLTIP_HEIGHT = 40;
const AnimatedSvgPath = RNAnimated.createAnimatedComponent(Path);
const AnimatedCircle = RNAnimated.createAnimatedComponent(Circle);

/** Amostra índices distribuídos incluindo sempre o primeiro e o último. */
function sampleIndices(length: number, max: number): number[] {
  if (length <= max) return Array.from({ length }, (_, i) => i);
  return Array.from({ length: max }, (_, i) => Math.round((i * (length - 1)) / (max - 1)));
}

/** Passo de escala "nice" (1, 2, 5 × 10ⁿ) para rótulos legíveis do eixo Y. */
function niceStep(range: number, maxTicks = 5): number {
  const rough = range / maxTicks;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / magnitude;
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return factor * magnitude;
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
  // A seleção fica vinculada à referência de `data`: trocar período/parâmetro a invalida.
  const [selection, setSelection] = useState<{ data: TrendPoint[]; index: number } | null>(null);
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

    const left = showAxis ? AXIS_WIDTH + (yAxisTitle ? 16 : 0) : CHART_INSET;
    const right = CHART_INSET;
    const padBottom = showLabels ? (xAxisTitle ? 36 : 24) : CHART_INSET;
    const plotTop = 10;
    const plotBottom = height - padBottom;
    const plotHeight = Math.max(plotBottom - plotTop, 16);

    const values = data.map((d) => d.value);
    const bandMin = limits?.warningMin;
    const bandMax = limits?.warningMax;
    const hasBand = bandMin !== undefined && bandMax !== undefined && bandMax > bandMin;

    const rawMin = Math.min(...values, bandMin ?? Infinity, bandMax ?? Infinity);
    const rawMax = Math.max(...values, bandMin ?? -Infinity, bandMax ?? -Infinity);
    const fallbackSpan = Math.max(Math.abs(rawMax), 1) * 0.05;
    const baseSpan = Math.max(rawMax - rawMin, minSpan ?? 0, fallbackSpan);
    // Margem única de 10% sobre a amplitude, sem inflar também o minSpan.
    const span = baseSpan * 1.1;
    const center = (rawMin + rawMax) / 2;
    const domainMin = center - span / 2;
    const domainMax = center + span / 2;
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

    let pathLength = 0;
    for (let i = 1; i < points.length; i++) {
      pathLength += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }

    // Ticks arredondados ("nice") dentro do domínio, sem sobreposição.
    const step = niceStep(domainSpan);
    const firstTick = Math.ceil(domainMin / step) * step;
    const yTicks: { value: number; y: number }[] = [];
    for (let i = 0; i < 12 && firstTick + i * step <= domainMax + step * 0.001; i++) {
      const value = Math.round((firstTick + i * step) * 1000) / 1000;
      const y = yFor(value);
      if (yTicks.every((t) => Math.abs(t.y - y) >= MIN_TICK_GAP)) {
        yTicks.push({ value, y });
      }
    }

    return {
      points,
      linePath,
      pathLength,
      yTicks,
      left,
      right,
      stepX,
      yFor,
      bandMin,
      bandMax,
      hasBand,
      plotTop,
      plotBottom,
      // Limita os rótulos X ao espaço disponível, sem sobreposição entre eles.
      labelIndices: sampleIndices(
        data.length,
        Math.min(MAX_X_LABELS, Math.max(2, Math.floor((svgWidth - left - right) / 64) + 1))
      ),
      dotIndices: showPoints ? sampleIndices(data.length, MAX_DOTS) : [],
    };
  }, [data, height, limits, minSpan, showAxis, showLabels, showPoints, svgWidth, yAxisTitle]);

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
            x1={showAxis ? AXIS_WIDTH + (yAxisTitle ? 16 : 0) : CHART_INSET}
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
    pathLength,
    yTicks,
    left,
    right,
    stepX,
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
  const selectedIndex = selection?.data === data ? selection.index : null;
  const selectedPoint = selectedIndex !== null ? points[selectedIndex] : null;
  const selectedData = selectedIndex !== null ? data[selectedIndex] : null;

  const selectIndexAt = (locationX: number, toggle: boolean) => {
    const index = Math.max(0, Math.min(data.length - 1, Math.round(locationX / stepX)));
    const currentIndex = selection?.data === data ? selection.index : null;
    setSelection(toggle && currentIndex === index ? null : { data, index });
  };

  const tooltipLeft = selectedPoint
    ? Math.min(
        Math.max(selectedPoint.x - TOOLTIP_WIDTH / 2, left),
        Math.max(left, svgWidth - right - TOOLTIP_WIDTH)
      )
    : 0;
  const tooltipTop = selectedPoint
    ? selectedPoint.y < plotTop + TOOLTIP_HEIGHT + 8
      ? selectedPoint.y + 12
      : selectedPoint.y - TOOLTIP_HEIGHT - 6
    : 0;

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

        {selectedPoint ? (
          <Circle
            key="selected-dot"
            cx={selectedPoint.x}
            cy={selectedPoint.y}
            r={5}
            fill={chartColor}
            stroke={colors.surface}
            strokeWidth={2}
            pointerEvents="none"
          />
        ) : null}

        {showLabels
          ? labelIndices.map((i, position) => {
              const isFirst = position === 0;
              const isLast = position === labelIndices.length - 1;
              return (
                <SvgText
                  key={`label-${i}`}
                  x={isFirst ? left : isLast ? svgWidth - right : points[i].x}
                  y={height - 10}
                  fill={colors.textMuted}
                  fontSize={typography.sizes['2xs']}
                  textAnchor={isFirst ? 'start' : isLast ? 'end' : 'middle'}
                  dy={0.3}
                >
                  {data[i].label}
                </SvgText>
              );
            })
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

      {/* Área contínua de inspeção: toque seleciona o ponto mais próximo, sem bloquear o scroll */}
      <Pressable
        style={[
          styles.inspectArea,
          {
            left,
            top: plotTop,
            width: svgWidth - left - right,
            height: plotBottom - plotTop,
          },
        ]}
        onPress={(event) => selectIndexAt(event.nativeEvent.locationX, true)}
        accessibilityRole="adjustable"
        accessibilityLabel={
          selectedData
            ? `Valor: ${fmt(selectedData.value)}${unit ? ` ${unit}` : ''} em ${selectedData.label}`
            : `Gráfico com ${data.length} pontos. Toque para inspecionar valores.`
        }
        accessibilityValue={
          selectedIndex !== null
            ? {
                min: 0,
                max: data.length - 1,
                now: selectedIndex,
                text: `${selectedIndex + 1} de ${data.length}`,
              }
            : undefined
        }
        accessibilityActions={[
          { name: 'increment', label: 'Próximo ponto' },
          { name: 'decrement', label: 'Ponto anterior' },
        ]}
        onAccessibilityAction={(event) => {
          const action = event.nativeEvent.actionName;
          if (action !== 'increment' && action !== 'decrement') return;
          const currentIndex = selection?.data === data ? selection.index : null;
          const index =
            action === 'increment'
              ? currentIndex === null
                ? 0
                : Math.min(currentIndex + 1, data.length - 1)
              : currentIndex === null
                ? data.length - 1
                : Math.max(currentIndex - 1, 0);
          setSelection({ data, index });
        }}
      />

      {/* Pop-up com a informação do ponto selecionado */}
      {selectedIndex !== null && selectedPoint && selectedData ? (
        <View
          pointerEvents="none"
          style={[
            styles.tooltip,
            {
              left: tooltipLeft,
              top: tooltipTop,
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.tooltipBody}>
            <Text
              variant="label"
              color={colors.textPrimary}
              style={styles.tooltipValue}
              numberOfLines={1}
            >
              {fmt(selectedData.value)} {unit ?? ''}
            </Text>
            <Text
              variant="caption"
              color={colors.textMuted}
              style={styles.tooltipLabel}
              numberOfLines={1}
            >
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
  empty: {
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inspectArea: {
    position: 'absolute',
  },
  tooltip: {
    position: 'absolute',
    width: TOOLTIP_WIDTH,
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
