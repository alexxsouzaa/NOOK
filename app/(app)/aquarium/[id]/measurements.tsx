import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { Text } from '~/components/ui/Text';
import { Button } from '~/components/ui/Button';
import { TextArea } from '~/components/ui/TextArea';
import { Alert } from '~/components/ui/Alert';
import { StatusBadge } from '~/components/ui/StatusBadge';
import { SectionHeader } from '~/components/ui/SectionHeader';
import { ProgressBar } from '~/components/ui/ProgressBar';
import { TopBar } from '~/components/ui/TopBar';
import { PressableScale } from '~/components/ui/PressableScale';
import { useTheme } from '~/theme/ThemeContext';
import { radius } from '~/theme';
import { useAquarium } from '~/hooks/useAquariums';
import { useCreateMeasurement } from '~/hooks/useMeasurements';
import { useEffectiveLimits } from '~/hooks/useParameterLimits';
import { useTopBarScroll } from '~/hooks/useTopBarScroll';
import { measurementSchema } from '~/schemas/measurementSchema';
import { evaluateParameter } from '~/utils/parameterRules';
import { getStatusColor } from '~/utils/parameterRules';
import { ParameterLimits, ParameterStatus } from '~/types/measurement';
import {
  Thermometer,
  Flask,
  Drops,
  Leaf,
  TestTube,
  Minus,
  Plus,
  CheckCircle,
  IconComponent,
} from 'reicon-react-native';

type ParamKey = 'temperature' | 'ph' | 'ammonia' | 'nitrite' | 'nitrate' | 'kh' | 'gh' | 'tds';

interface ParamDef {
  key: ParamKey;
  label: string;
  unit: string;
  step: number;
  placeholder: string;
  icon: IconComponent;
}

const PARAMS: ParamDef[] = [
  {
    key: 'temperature',
    label: 'Temperatura',
    unit: '°C',
    step: 0.1,
    placeholder: '26,5',
    icon: Thermometer,
  },
  {
    key: 'ph',
    label: 'pH',
    unit: '',
    step: 0.1,
    placeholder: '7,2',
    icon: Flask,
  },
  {
    key: 'ammonia',
    label: 'Amônia',
    unit: 'ppm',
    step: 0.01,
    placeholder: '0',
    icon: Drops,
  },
  {
    key: 'nitrite',
    label: 'Nitrito',
    unit: 'ppm',
    step: 0.01,
    placeholder: '0',
    icon: Drops,
  },
  {
    key: 'nitrate',
    label: 'Nitrato',
    unit: 'ppm',
    step: 1,
    placeholder: '15',
    icon: Leaf,
  },
  {
    key: 'kh',
    label: 'KH',
    unit: 'dKH',
    step: 1,
    placeholder: '4',
    icon: TestTube,
  },
  {
    key: 'gh',
    label: 'GH',
    unit: 'dGH',
    step: 1,
    placeholder: '8',
    icon: Flask,
  },
  {
    key: 'tds',
    label: 'TDS',
    unit: 'ppm',
    step: 1,
    placeholder: '180',
    icon: Drops,
  },
];

function rangeText(param: ParamDef, limits: ParameterLimits): string {
  const { warningMin, warningMax } = limits;
  const unit = param.unit ? ` ${param.unit}` : '';
  if (warningMin !== undefined && warningMax !== undefined)
    return `Faixa ideal: ${warningMin} – ${warningMax}${unit}`;
  if (warningMax !== undefined) return `Máx. ideal: ${warningMax}${unit}`;
  if (warningMin !== undefined) return `Mín. ideal: ${warningMin}${unit}`;
  return 'Sem faixa definida';
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function ParamCard({
  param,
  limits,
  value,
  onChange,
}: {
  param: ParamDef;
  limits: ParameterLimits;
  value: string;
  onChange: (value: string) => void;
}) {
  const { colors, isDark } = useTheme();
  const Icon = param.icon;

  const parsed = value !== '' ? Number(value) : NaN;
  const status: ParameterStatus = isNaN(parsed) ? 'no_data' : evaluateParameter(parsed, limits);

  const rowColor =
    status === 'normal'
      ? colors.success
      : status === 'warning'
        ? colors.warning
        : status === 'critical'
          ? colors.danger
          : colors.border;

  const { bg, fg } = paramTint(param.key, colors, isDark);

  const adjust = (delta: number) => {
    const base = isNaN(parsed)
      ? limits.warningMin !== undefined
        ? limits.warningMin
        : limits.min
      : parsed;
    const next = round(base + delta);
    const clamped = delta < 0 ? Math.max(limits.min, next) : next;
    onChange(String(clamped));
  };

  return (
    <View
      style={[
        styles.paramCard,
        {
          backgroundColor: colors.surface,
          borderColor: status === 'no_data' ? colors.border : colors.border,
        },
      ]}
    >
      <View style={styles.paramHeader}>
        <View style={styles.paramTitleRow}>
          <View style={[styles.paramIcon, { backgroundColor: bg }]}>
            <Icon size={16} color={fg} />
          </View>
          <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '600' }}>
            {param.label}
          </Text>
        </View>
        {status === 'no_data' ? (
          <Text variant="caption" color={colors.textFaint} style={{ fontFamily: 'monospace' }}>
            {rangeText(param, limits)}
          </Text>
        ) : (
          <StatusBadge status={status} size="sm" />
        )}
      </View>

      <View
        style={[
          styles.stepperRow,
          { backgroundColor: colors.surfaceSecondary, borderColor: rowColor },
        ]}
      >
        <PressableScale
          onPress={() => adjust(-param.step)}
          style={styles.stepBtnWrap}
          accessibilityRole="button"
          accessibilityLabel={`Diminuir ${param.label}`}
        >
          <View style={[styles.stepBtn, { backgroundColor: colors.surface }]}>
            <Minus size={18} color={colors.textSecondary} />
          </View>
        </PressableScale>

        <View style={styles.inputWrap}>
          <TextInput
            style={[styles.paramInput, { color: colors.textPrimary }]}
            value={value}
            onChangeText={onChange}
            keyboardType="decimal-pad"
            placeholder={param.placeholder}
            placeholderTextColor={colors.textFaint}
            accessibilityLabel={param.label}
          />
          {param.unit ? (
            <Text variant="bodySmall" color={colors.textMuted}>
              {param.unit}
            </Text>
          ) : null}
        </View>

        <PressableScale
          onPress={() => adjust(param.step)}
          style={styles.stepBtnWrap}
          accessibilityRole="button"
          accessibilityLabel={`Aumentar ${param.label}`}
        >
          <View style={[styles.stepBtn, { backgroundColor: colors.primarySubtle }]}>
            <Plus size={18} color={colors.primary} />
          </View>
        </PressableScale>
      </View>

      {status === 'no_data' ? null : (
        <Text
          variant="caption"
          color={getStatusColor(status, isDark ? 'dark' : 'light')}
          style={{ fontWeight: '500', fontFamily: 'monospace' }}
        >
          {rangeText(param, limits)}
        </Text>
      )}
    </View>
  );
}

/** Agrupamento dos parâmetros em seções lógicas para reduzir carga cognitiva (§12 — agrupar). */
const PARAM_GROUPS: { title: string; keys: ParamKey[] }[] = [
  { title: 'Físico', keys: ['temperature'] },
  { title: 'Ciclo do nitrogênio', keys: ['ammonia', 'nitrite', 'nitrate'] },
  { title: 'Dureza e acidez', keys: ['ph', 'kh', 'gh'] },
  { title: 'Sólidos', keys: ['tds'] },
];

export default function NovaMedicaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data: aquarium } = useAquarium(id!);
  const mutation = useCreateMeasurement();
  const effectiveLimits = useEffectiveLimits(id!);
  const { scrolled, onScroll } = useTopBarScroll();

  const [values, setValues] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filledCount = PARAMS.filter((p) => {
    const v = values[p.key];
    return v !== undefined && v.trim() !== '';
  }).length;
  const progressPct = Math.round((filledCount / PARAMS.length) * 100);

  const handleChange = (key: ParamKey, value: string) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setFormError(null);
  };

  const handleSave = async () => {
    const payload: Record<string, unknown> = { aquariumId: id!, measuredAt: new Date() };
    for (const param of PARAMS) {
      const raw = values[param.key];
      if (raw !== undefined && raw.trim() !== '') {
        const num = Number(raw);
        if (!isNaN(num)) payload[param.key] = num;
      }
    }
    if (notes.trim() !== '') payload.notes = notes.trim();

    const result = measurementSchema.safeParse(payload);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? 'Dados inválidos. Revise os parâmetros.');
      return;
    }

    try {
      await mutation.mutateAsync(result.data);
      router.back();
    } catch {
      setFormError('Não foi possível salvar a medição. Tente novamente.');
    }
  };

  return (
    <Screen safeArea={false} padding={false}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TopBar
          title="Nova medição"
          scrolled={scrolled}
          onBack={() => router.navigate(`/(app)/aquarium/${id}`)}
        />

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.contextCard, { backgroundColor: colors.surface }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text variant="h4" color={colors.textPrimary}>
                {aquarium?.name || 'Aquário'}
              </Text>
              <Text variant="caption" color={colors.textMuted}>
                {filledCount}/{PARAMS.length} preenchidos
              </Text>
            </View>
            <ProgressBar
              value={progressPct / 100}
              height={6}
              color={progressPct === 100 ? colors.success : colors.primary}
            />
            <Text variant="caption" color={colors.textMuted} style={{ marginTop: 8 }}>
              Informe os parâmetros medidos. Preencha ao menos um para salvar.
            </Text>
          </View>

          <SectionHeader title="Parâmetros" />

          {PARAM_GROUPS.map((group) => (
            <View key={group.title}>
              <Text variant="caption" color={colors.textMuted} style={styles.groupLabel}>
                {group.title}
              </Text>
              {group.keys.map((key) => {
                const param = PARAMS.find((p) => p.key === key);
                if (!param) return null;
                return (
                  <ParamCard
                    key={key}
                    param={param}
                    limits={effectiveLimits[key]}
                    value={values[key] || ''}
                    onChange={(v) => handleChange(key, v)}
                  />
                );
              })}
            </View>
          ))}

          <TextArea
            label="Observações"
            value={notes}
            onChangeText={(v) => {
              setNotes(v);
              setFormError(null);
            }}
            placeholder="Anotações opcionais sobre a medição..."
            maxLength={500}
            containerStyle={{ marginTop: 4 }}
          />

          {formError ? (
            <Alert
              variant="danger"
              title="Não foi possível salvar"
              message={formError}
              style={{ marginTop: 4 }}
            />
          ) : null}

          <View style={{ height: 8 }} />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
          <Button
            title="Salvar medição"
            onPress={handleSave}
            loading={mutation.isPending}
            disabled={filledCount === 0}
            variant="primary"
            size="lg"
            icon={<CheckCircle size={18} color={colors.onPrimary} />}
            style={{ width: '100%' }}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function paramTint(key: ParamKey, colors: Record<string, string>, isDark: boolean) {
  switch (key) {
    case 'temperature':
      return { bg: colors.dangerBg, fg: isDark ? colors.danger : colors.dangerText };
    case 'ph':
      return { bg: colors.infoBg, fg: isDark ? colors.info : colors.infoText };
    case 'ammonia':
    case 'nitrite':
      return { bg: colors.warningBg, fg: isDark ? colors.warning : colors.warningText };
    case 'nitrate':
      return { bg: colors.successBg, fg: isDark ? colors.success : colors.successText };
    case 'kh':
    case 'gh':
      return { bg: colors.accentLight, fg: colors.accent };
    case 'tds':
      return { bg: colors.infoBg, fg: isDark ? colors.info : colors.infoText };
  }
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 28,
  },
  contextCard: {
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  groupLabel: {
    marginBottom: 8,
    marginTop: 4,
    fontWeight: '600',
  },
  paramCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    gap: 12,
  },
  paramHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  paramTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  paramIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 6,
  },
  stepBtnWrap: {
    borderRadius: 8,
  },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
  },
  paramInput: {
    flexShrink: 1,
    minWidth: 60,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '600',
    fontFamily: 'monospace',
    paddingVertical: 8,
  },
  footer: {
    padding: 16,
    paddingBottom: 24,
    borderTopWidth: 1,
  },
});
