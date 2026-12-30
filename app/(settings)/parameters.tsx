import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { Text } from '~/components/ui/Text';
import { Input } from '~/components/ui/Input';
import { Button } from '~/components/ui/Button';
import { Alert } from '~/components/ui/Alert';
import { Skeleton } from '~/components/ui/Skeleton';
import { EmptyState } from '~/components/ui/EmptyState';
import { useTheme } from '~/theme/ThemeContext';
import { radius, spacing } from '~/theme';
import { defaultParameterLimits } from '~/types/measurement';
import { useAquariums } from '~/hooks/useAquariums';
import { useSelectedAquarium } from '~/hooks/useSelectedAquarium';
import { useAquariumLimits, useSaveAquariumLimits } from '~/hooks/useParameterLimits';
import { useTopBarScroll } from '~/hooks/useTopBarScroll';
import { ParameterLimitsOverrides } from '~/services/repositories/parameterLimitsRepository';
import {
  Thermometer,
  Flask,
  Drops,
  TestTube,
  Save,
  RotateLeft,
  CheckCircle,
  IconComponent,
} from 'reicon-react-native';

type FieldRow = { min: string; max: string };
type FormState = Record<string, FieldRow>;

const paramMeta: Record<
  string,
  { label: string; unit: string; icon: IconComponent; hint: string }
> = {
  temperature: {
    label: 'Temperatura',
    unit: '°C',
    hint: 'Faixa ideal para a maioria dos peixes',
    icon: Thermometer,
  },
  ph: { label: 'pH', unit: '', hint: 'Acidez / alcalinidade', icon: Flask },
  ammonia: { label: 'Amônia', unit: 'ppm', hint: 'Tóxico em níveis elevados', icon: Drops },
  nitrite: { label: 'Nitrito', unit: 'ppm', hint: 'Intermediário do ciclo', icon: Drops },
  nitrate: { label: 'Nitrato', unit: 'ppm', hint: 'Nutriente · controle por trocas', icon: Drops },
  kh: { label: 'KH', unit: 'dKH', hint: 'Dureza carbonatada', icon: TestTube },
  gh: { label: 'GH', unit: 'dGH', hint: 'Dureza geral', icon: TestTube },
  tds: { label: 'TDS', unit: 'ppm', hint: 'Sólidos dissolvidos', icon: Drops },
};

function defaultRange(key: string): FieldRow {
  const l = defaultParameterLimits[key] ?? { min: 0, max: 0 };
  return {
    min: String(l.warningMin !== undefined ? l.warningMin : l.min),
    max: String(l.warningMax !== undefined ? l.warningMax : l.max),
  };
}

function initWithSaved(saved: ParameterLimitsOverrides): FormState {
  const out: FormState = {};
  for (const key of Object.keys(defaultParameterLimits)) {
    const base = defaultRange(key);
    const override = saved[key];
    out[key] = {
      min: override?.idealMin !== undefined ? String(override.idealMin) : base.min,
      max: override?.idealMax !== undefined ? String(override.idealMax) : base.max,
    };
  }
  return out;
}

function LimitsSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Skeleton width="85%" height={14} borderRadius={6} />
      {Array.from({ length: 4 }).map((_, i) => (
        <View
          key={i}
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 14,
            gap: 12,
          }}
        >
          <Skeleton width="45%" height={16} borderRadius={6} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Skeleton width="45%" height={48} borderRadius={8} />
            <Skeleton width="10%" height={48} borderRadius={8} />
            <Skeleton width="45%" height={48} borderRadius={8} />
          </View>
        </View>
      ))}
    </View>
  );
}

function LimitsFormBody({
  saved,
  saveMutation,
  onScrollChange,
}: {
  saved: ParameterLimitsOverrides;
  saveMutation: ReturnType<typeof useSaveAquariumLimits>;
  onScrollChange?: (scrolled: boolean) => void;
}) {
  const { colors } = useTheme();
  const [form, setForm] = useState<FormState>(() => initWithSaved(saved));
  const [error, setError] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const setField = (key: string, field: 'min' | 'max', value: string) => {
    setError(null);
    setErrorKey(null);
    setSuccess(false);
    setIsDirty(true);
    setForm((prev) => ({ ...prev, [key]: { ...prev[key], [field]: value } }));
  };

  const validateField = (key: string, field: 'min' | 'max', value: string): string | null => {
    const entry = form[key];
    if (!entry) return null;
    const meta = paramMeta[key];
    const num = value.trim() === '' ? null : Number(value);

    if (num !== null && isNaN(num)) {
      return `${meta.label}: valor ${field === 'min' ? 'mínimo' : 'máximo'} inválido.`;
    }

    const other = field === 'min' ? entry.max : entry.min;
    const otherNum = other.trim() === '' ? null : Number(other);

    if (field === 'min' && num !== null && otherNum !== null && num >= otherNum) {
      return `${meta.label}: o mínimo deve ser menor que o máximo.`;
    }
    if (field === 'max' && otherNum !== null && num !== null && num <= otherNum) {
      return `${meta.label}: o máximo deve ser maior que o mínimo.`;
    }

    return null;
  };

  const handleBlur = (key: string, field: 'min' | 'max', value: string) => {
    const err = validateField(key, field, value);
    setFieldErrors((prev) => {
      const next = { ...prev };
      const fieldKey = `${key}.${field}`;
      if (err) {
        next[fieldKey] = err;
      } else {
        delete next[fieldKey];
      }
      return next;
    });
  };

  const buildOverrides = (): {
    overrides: ParameterLimitsOverrides;
    error: string | null;
    errorKey: string | null;
  } => {
    const overrides: ParameterLimitsOverrides = {};
    for (const key of Object.keys(defaultParameterLimits)) {
      const entry = form[key];
      if (!entry) continue;
      const meta = paramMeta[key];
      const minNum = entry.min.trim() === '' ? null : Number(entry.min);
      const maxNum = entry.max.trim() === '' ? null : Number(entry.max);

      if (minNum !== null && isNaN(minNum)) {
        return { overrides, error: `${meta.label}: valor mínimo inválido.`, errorKey: key };
      }
      if (maxNum !== null && isNaN(maxNum)) {
        return { overrides, error: `${meta.label}: valor máximo inválido.`, errorKey: key };
      }
      if (minNum !== null && maxNum !== null && minNum >= maxNum) {
        return {
          overrides,
          error: `${meta.label}: o mínimo deve ser menor que o máximo.`,
          errorKey: key,
        };
      }

      const override: ParameterLimitsOverrides[string] = {};
      if (minNum !== null) override.idealMin = minNum;
      if (maxNum !== null) override.idealMax = maxNum;
      if (Object.keys(override).length > 0) overrides[key] = override;
    }
    return { overrides, error: null, errorKey: null };
  };

  const handleSave = async () => {
    const { overrides, error: err, errorKey: eKey } = buildOverrides();
    if (err) {
      setError(err);
      setErrorKey(eKey);
      return;
    }
    try {
      await saveMutation.mutateAsync(overrides);
      setError(null);
      setErrorKey(null);
      setSuccess(true);
      setIsDirty(false);
    } catch {
      setError('Não foi possível salvar os limites. Tente novamente.');
    }
  };

  const handleReset = async () => {
    try {
      await saveMutation.mutateAsync({});
      setForm(initWithSaved({}));
      setError(null);
      setErrorKey(null);
      setSuccess(true);
      setIsDirty(false);
    } catch {
      setError('Não foi possível restaurar os padrões.');
    }
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={32}
      onScroll={({ nativeEvent }) => onScrollChange?.(nativeEvent.contentOffset.y > 0)}
      contentContainerStyle={styles.content}
    >
      <Text variant="bodySmall" color={colors.textSecondary} style={styles.intro}>
        Ajuste a faixa ideal deste aquário. Medições fora da faixa aparecem como atenção ou críticas
        nas avaliações.
      </Text>

      {error ? (
        <Alert
          variant="danger"
          title="Revise a faixa"
          message={error}
          style={{ marginBottom: 12 }}
        />
      ) : null}
      {success ? (
        <>
          <Alert
            variant="success"
            title="Limites salvos"
            message="O novo intervalo já é usado nas avaliações deste aquário."
            style={{ marginBottom: 12 }}
          />
          <Button
            variant="ghost"
            onPress={() => setSuccess(false)}
            style={{ marginTop: 8, width: '100%' }}
          >
            <RotateLeft size={14} color={colors.primary} />
            <Text color={colors.primary}>Fechar</Text>
          </Button>
        </>
      ) : null}

      {Object.entries(paramMeta).map(([key, meta]) => {
        const current = form[key];
        const isError = errorKey === key;
        return (
          <View
            key={key}
            style={[
              styles.card,
              {
                borderColor: isError ? colors.danger : colors.border,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.icon, { backgroundColor: colors.primarySubtle }]}>
                <meta.icon size={18} color={colors.primaryDark} />
              </View>
              <View style={styles.cardInfoCircle}>
                <Text variant="body" color={colors.textPrimary} style={{ fontWeight: '600' }}>
                  {meta.label}
                  {meta.unit ? (
                    <Text variant="caption" color={colors.textMuted}>
                      {'  '}
                      {meta.unit}
                    </Text>
                  ) : null}
                </Text>
                <Text variant="caption" color={colors.textMuted}>
                  {meta.hint}
                </Text>
              </View>
            </View>

            <View style={styles.inputRow}>
              <View style={{ flex: 1 }}>
                <Input
                  label={`Ideal mín.${meta.unit ? ` (${meta.unit})` : ''}`}
                  placeholder="Insira valor"
                  value={current.min}
                  onChangeText={(v) => setField(key, 'min', v)}
                  onBlur={() => handleBlur(key, 'min', current.min)}
                  keyboardType="numeric"
                  // Passa espaço para ativar borda vermelha sem exibir texto duplicado (erro já no Alert acima)
                  error={fieldErrors[`${key}.min`] ? ' ' : undefined}
                />
              </View>
              <Text variant="bodySmall" color={colors.textMuted} style={styles.between}>
                até
              </Text>
              <View style={{ flex: 1 }}>
                <Input
                  label={`Ideal máx.${meta.unit ? ` (${meta.unit})` : ''}`}
                  placeholder="Insira valor"
                  value={current.max}
                  onChangeText={(v) => setField(key, 'max', v)}
                  onBlur={() => handleBlur(key, 'max', current.max)}
                  keyboardType="numeric"
                  // Passa espaço para ativar borda vermelha sem exibir texto duplicado (erro já no Alert acima)
                  error={fieldErrors[`${key}.max`] ? ' ' : undefined}
                />
              </View>
            </View>
          </View>
        );
      })}

      <View style={{ marginTop: spacing[2] }}>
        <Button
          onPress={handleSave}
          loading={saveMutation.isPending}
          disabled={!isDirty}
          size="lg"
          style={{ width: '100%' }}
        >
          <Save size={18} color={colors.onPrimary} />
          <Text>Salvar limites</Text>
        </Button>
        {isDirty && (
          <Text variant="caption" color={colors.textMuted} style={{ marginTop: spacing[1], textAlign: 'center' }}>
            Alterações não salvas
          </Text>
        )}
        <Button onPress={handleReset} variant="ghost" style={{ marginTop: spacing[2], width: '100%' }}>
          <RotateLeft size={16} color={colors.primary} />
          <Text color={colors.primary}>Restaurar padrões</Text>
        </Button>
      </View>

      <View style={styles.footerNote}>
        <CheckCircle size={14} color={colors.textFaint} />
        <Text variant="caption" color={colors.textFaint}>
          Valores em branco usam o padrão original.
        </Text>
      </View>
    </ScrollView>
  );
}

function LimitsForm({
  aquariumId,
  onScrollChange,
}: {
  aquariumId: string;
  onScrollChange?: (scrolled: boolean) => void;
}) {
  const { data: saved, isLoading } = useAquariumLimits(aquariumId);
  const saveMutation = useSaveAquariumLimits(aquariumId);
  if (isLoading || saved === undefined) return <LimitsSkeleton />;
  return (
    <LimitsFormBody
      key={aquariumId}
      saved={saved}
      saveMutation={saveMutation}
      onScrollChange={onScrollChange}
    />
  );
}

export default function ParametrosScreen() {
  const { colors } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums } = useAquariums();
  const { selectedId, setSelectedId } = useSelectedAquarium();
  const { scrolled, setScrolled } = useTopBarScroll();

  const activeId =
    selectedId && aquariums?.some((a) => a.id === selectedId)
      ? selectedId
      : (aquariums?.[0]?.id ?? '');

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar
        title="Limites ideais"
        titleSize="lg"
        subtitle={aquariums?.find((a) => a.id === activeId)?.name}
        scrolled={scrolled}
      />

      {loadingAquariums ? (
        <LimitsSkeleton />
      ) : !aquariums || aquariums.length === 0 ? (
        <EmptyState
          icon={<Drops size={48} color={colors.textMuted} />}
          title="Nenhum aquário cadastrado"
          message="Cadastre um aquário para configurar as faixas ideais de cada parâmetro."
          action={
            <Button onPress={() => router.push('/create-aquarium')}>
              <Text>Criar aquário</Text>
            </Button>
          }
        />
      ) : (
        <>
          <View style={styles.selectorWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.selector}
            >
              {aquariums.map((aq) => {
                const active = aq.id === activeId;
                return (
                  <TouchableOpacity
                    key={aq.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setSelectedId(aq.id)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      variant="bodySmall"
                      color={active ? colors.onPrimary : colors.textSecondary}
                      style={{ fontWeight: active ? '600' : '500' }}
                    >
                      {aq.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <LimitsForm key={activeId} aquariumId={activeId} onScrollChange={setScrolled} />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing[4],
    paddingBottom: spacing[10],
  },
  intro: {
    marginBottom: spacing[4],
    lineHeight: 20,
  },
  selectorWrap: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[3],
    paddingBottom: spacing[1],
  },
  selector: {
    gap: spacing[2],
  },
  chip: {
    paddingVertical: spacing[2],
    paddingHorizontal: spacing[3],
    borderRadius: radius.full,
    borderWidth: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing[3],
    marginBottom: spacing[3],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2.5],
    marginBottom: spacing[2.5],
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfoCircle: {
    flex: 1,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing[2],
  },
  between: {
    paddingBottom: spacing[4],
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[1.5],
    marginTop: spacing[3],
  },
});
