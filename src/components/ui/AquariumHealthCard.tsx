import { View, StyleProp, ViewStyle } from 'react-native';
import { ArrowRightUp } from 'reicon-react-native';
import { Text } from './Text';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './Card';
import { Badge, type BadgeVariant } from './Badge';
import { Progress } from './Progress';
import { useTheme } from '../../theme/ThemeContext';
import type { ColorTheme } from '../../theme';
import { cn } from '../../lib/utils';

export interface AquariumHealthCardProps {
  /** 0–100; null = sem medições. */
  score: number | null;
  /** Estado do card: dirige o chip "No ideal/Atenção/Sem dados", a cor do número e da barra. */
  status?: 'ok' | 'attention' | 'empty';
  /** Linha de contexto sob o número (ex.: "2 fora do ideal"). */
  detail?: string;
  onPress?: () => void;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

type HealthStatus = NonNullable<AquariumHealthCardProps['status']>;

const STATUS_META: Record<
  HealthStatus,
  {
    badge: BadgeVariant;
    numberClass: string;
    indicatorColor: (colors: ColorTheme) => string;
    label: string;
  }
> = {
  ok: {
    badge: 'success',
    numberClass: 'text-foreground',
    indicatorColor: (colors) => colors.success,
    label: 'No ideal',
  },
  attention: {
    badge: 'danger',
    numberClass: 'text-destructive',
    indicatorColor: (colors) => colors.danger,
    label: 'Atenção',
  },
  empty: {
    badge: 'neutral',
    numberClass: 'text-muted-foreground',
    indicatorColor: (colors) => colors.textMuted,
    label: 'Sem dados',
  },
};

export function AquariumHealthCard({
  score,
  status = 'empty',
  detail,
  onPress,
  className,
  style,
}: AquariumHealthCardProps) {
  const { colors } = useTheme();
  const meta = STATUS_META[status];
  const noData = score === null;
  const displayScore = noData ? 0 : score;
  const a11yLabel = noData
    ? `Saúde do aquário: sem dados. ${detail ?? ''}`
    : `Saúde do aquário: ${displayScore} de 100. ${meta.label}. ${detail ?? ''}`;

  const content = (
    <>
      <CardHeader className="flex-row items-center justify-between gap-4">
        <View className="flex-shrink flex-row items-center gap-2">
          <CardTitle>Saúde do Aquário</CardTitle>
          <Badge variant={meta.badge} size="sm">
            {meta.label}
          </Badge>
        </View>

        {onPress ? (
          <View
            className="size-11 items-center justify-center rounded-full bg-foreground"
            pointerEvents="none"
          >
            <ArrowRightUp size={16} color={colors.background} />
          </View>
        ) : null}
      </CardHeader>

      <CardContent className="gap-1">
        <Text
          variant="mono"
          className={cn('text-[40px] font-black leading-[44px] tracking-tight', meta.numberClass)}
        >
          {noData ? '--' : `${displayScore}`}
          <Text className="text-[18px] font-medium leading-[22px] text-muted-foreground">%</Text>
        </Text>
        {detail ? <CardDescription>{detail}</CardDescription> : null}
      </CardContent>

      <CardFooter>
        <Progress value={displayScore} max={100} color={meta.indicatorColor(colors)} />
      </CardFooter>
    </>
  );

  return (
    <Card
      onPress={onPress}
      className={cn('gap-3', className)}
      style={style}
      accessibilityLabel={onPress ? a11yLabel : undefined}
    >
      {content}
    </Card>
  );
}
