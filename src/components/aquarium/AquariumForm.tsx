import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Plus, X } from 'reicon-react-native';
import { Input } from '../ui/Input';
import { Select, SelectOption } from '../ui/Select';
import { Toggle } from '../ui/Toggle';
import { Button } from '../ui/Button';
import { Chip } from '../ui/Chip';
import { Text } from '../ui/Text';
import { useTheme } from '../../theme/ThemeContext';
import { radius } from '../../theme';
import {
  Aquarium,
  AquariumInput,
  AquariumType,
  FaunaEntry,
  FloraEntry,
} from '../../types/aquarium';
import {
  calculateGrossVolume,
  calculateUsableVolume,
  formatLiter,
  toCm,
} from '../../utils/aquariumCapacity';

export const AQUARIUM_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Água doce', value: 'freshwater' },
  { label: 'Marinho', value: 'saltwater' },
  { label: 'Salobra', value: 'brackish' },
  { label: 'Paludário', value: 'paludarium' },
  { label: 'Ripário', value: 'riparium' },
  { label: 'Vivário', value: 'vivarium' },
];

const FILTRATION_OPTIONS = ['Interno', 'Hang-on', 'Canister', 'Esponja', 'Sump'];
const LIGHTING_OPTIONS = ['LED', 'RGB', 'T5', 'HQI'];

interface AquariumFormProps {
  initial?: Aquarium | null;
  onSubmit: (data: AquariumInput) => void;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  loading?: boolean;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.section,
        { borderColor: colors.cardBorder, backgroundColor: colors.surfaceElevated },
      ]}
    >
      <Text variant="bodySmall" color={colors.textPrimary} style={styles.sectionTitle}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export function AquariumForm({
  initial,
  onSubmit,
  submitLabel,
  submitIcon,
  loading,
}: AquariumFormProps) {
  const { colors } = useTheme();
  const dim = initial?.dimensions;

  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<AquariumType>(initial?.type ?? 'freshwater');
  const [length, setLength] = useState(dim ? String(dim.length ?? '') : '');
  const [width, setWidth] = useState(dim ? String(dim.width ?? '') : '');
  const [height, setHeight] = useState(dim ? String(dim.height ?? '') : '');
  const [substrateHeight, setSubstrateHeight] = useState(
    dim ? String(dim.substrateHeight ?? 0) : ''
  );
  const [fauna, setFauna] = useState<FaunaEntry[]>(initial?.fauna ?? []);
  const [flora, setFlora] = useState<FloraEntry[]>(initial?.flora ?? []);
  const [hasFilter, setHasFilter] = useState(!!initial?.filtration);
  const [filtration, setFiltration] = useState(initial?.filtration ?? '');
  const [hasLight, setHasLight] = useState(!!initial?.lighting);
  const [lighting, setLighting] = useState(initial?.lighting ?? '');
  const [heater, setHeater] = useState(!!initial?.heater);
  const [co2, setCo2] = useState(!!initial?.co2);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formNotice, setFormNotice] = useState<string | null>(null);

  const l = toCm(length);
  const w = toCm(width);
  const h = toCm(height);
  const s = toCm(substrateHeight);
  const dimsValid = l > 0 && w > 0 && h > 0;
  const gross = dimsValid ? calculateGrossVolume(l, w, h) : null;
  const usable = dimsValid && s >= 0 && s < h ? calculateUsableVolume(l, w, h, s) : null;

  const setFaunaEntry = (i: number, patch: Partial<FaunaEntry>) =>
    setFauna((cur) => cur.map((e, j) => (j === i ? { ...e, ...patch } : e)));
  const setFloraEntry = (i: number, patch: Partial<FloraEntry>) =>
    setFlora((cur) => cur.map((e, j) => (j === i ? { ...e, ...patch } : e)));

  const handleSubmit = () => {
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Informe o nome do aquário.';
    if (l <= 0 || w <= 0 || h <= 0) next.dims = 'Informe dimensões válidas (todas acima de zero).';
    if (s > 0 && s >= h)
      next.substrate = 'A altura do substrato não pode ser maior ou igual à altura do aquário.';
    const partialFauna = fauna.some((f) => f.quantity > 0 && !f.species.trim());
    const partialFlora = flora.some((f) => f.quantity > 0 && !f.plant.trim());
    if (partialFauna) next.fauna = 'Informe a espécie do animal.';
    if (partialFlora) next.flora = 'Informe a planta.';
    if (Object.keys(next).length > 0) {
      setErrors(next);
      setFormNotice('Revise os campos destacados.');
      return;
    }
    setErrors({});
    setFormNotice(null);

    const cleanFauna = fauna
      .filter((f) => f.species.trim() !== '' && f.quantity > 0)
      .map((f) => ({ species: f.species.trim(), quantity: Math.max(1, Math.round(f.quantity)) }));
    const cleanFlora = flora
      .filter((f) => f.plant.trim() !== '' && f.quantity > 0)
      .map((f) => ({ plant: f.plant.trim(), quantity: Math.max(1, Math.round(f.quantity)) }));

    onSubmit({
      name: name.trim(),
      type,
      volume: gross as number,
      usableVolume: usable ?? undefined,
      dimensions: { length: l, width: w, height: h, substrateHeight: s > 0 ? s : 0 },
      filtration: hasFilter ? filtration || 'Interno' : undefined,
      lighting: hasLight ? lighting || 'LED' : undefined,
      co2: co2 || undefined,
      heater: heater || undefined,
      fauna: cleanFauna.length > 0 ? cleanFauna : undefined,
      flora: cleanFlora.length > 0 ? cleanFlora : undefined,
    });
  };

  const filterChips = hasFilter && (
    <View style={styles.chips}>
      {FILTRATION_OPTIONS.map((opt) => (
        <Chip
          key={opt}
          label={opt}
          selected={filtration === opt}
          onPress={() => setFiltration(opt)}
        />
      ))}
    </View>
  );

  const lightChips = hasLight && (
    <View style={styles.chips}>
      {LIGHTING_OPTIONS.map((opt) => (
        <Chip key={opt} label={opt} selected={lighting === opt} onPress={() => setLighting(opt)} />
      ))}
    </View>
  );

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
    >
      {formNotice ? (
        <View
          style={[styles.notice, { borderColor: colors.danger, backgroundColor: colors.dangerBg }]}
        >
          <Text variant="bodySmall" color={colors.dangerText}>
            {formNotice}
          </Text>
        </View>
      ) : null}

      <Section title="Informações">
        <Input
          label="Nome do aquário"
          value={name}
          onChangeText={setName}
          placeholder="Ex.: Aquário Nature"
          hint="Aparecerá no dashboard e nos registros."
        />
        <Select
          label="Tipo de aquário"
          value={type}
          options={AQUARIUM_TYPE_OPTIONS}
          onChange={(v) => setType(v as AquariumType)}
        />
      </Section>

      <Section title="Dimensões">
        <View style={styles.dimRow}>
          <View style={{ flex: 1 }}>
            <Input
              label="Comprimento (cm)"
              value={length}
              onChangeText={setLength}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Largura (cm)"
              value={width}
              onChangeText={setWidth}
              keyboardType="numeric"
            />
          </View>
        </View>
        <View style={styles.dimRow}>
          <View style={{ flex: 1 }}>
            <Input
              label="Altura (cm)"
              value={height}
              onChangeText={setHeight}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Input
              label="Substrato (cm)"
              value={substrateHeight}
              onChangeText={setSubstrateHeight}
              keyboardType="numeric"
            />
          </View>
        </View>
        {errors.dims ? (
          <Text variant="caption" color={colors.dangerText}>
            {errors.dims}
          </Text>
        ) : null}
        {errors.substrate ? (
          <Text variant="caption" color={colors.dangerText}>
            {errors.substrate}
          </Text>
        ) : null}

        <View
          style={[
            styles.capacity,
            { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
          ]}
        >
          <View style={styles.capacityRow}>
            <Text variant="bodySmall" color={colors.textSecondary}>
              Capacidade total
            </Text>
            <Text variant="h4" color={colors.textPrimary}>
              {formatLiter(gross)} L
            </Text>
          </View>
          <View style={styles.capacityRow}>
            <Text variant="bodySmall" color={colors.textSecondary}>
              Capacidade útil estimada
            </Text>
            <Text variant="h4" color={colors.textPrimary}>
              {formatLiter(usable)} L
            </Text>
          </View>
          <Text variant="caption" color={colors.textFaint}>
            Estimativa aproximada. Rochas, troncos e equipamentos também ocupam espaço.
          </Text>
        </View>
      </Section>

      <Section title="Fauna">
        {fauna.map((f, i) => (
          <View key={i} style={[styles.entryRow, { borderColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Input
                label="Espécie"
                value={f.species}
                onChangeText={(v) => setFaunaEntry(i, { species: v })}
                placeholder="Ex.: Mato Grosso"
              />
            </View>
            <View style={{ width: 76, marginLeft: 8 }}>
              <Input
                label="Qtd."
                value={String(f.quantity)}
                onChangeText={(v) =>
                  setFaunaEntry(i, { quantity: Number(v.replace(',', '.')) || 0 })
                }
                keyboardType="numeric"
              />
            </View>
            <TouchableOpacity
              onPress={() => setFauna((cur) => cur.filter((_, j) => j !== i))}
              accessibilityRole="button"
              accessibilityLabel="Remover animal"
              style={[styles.removeBtn, { borderColor: colors.border }]}
            >
              <X size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))}
        {errors.fauna ? (
          <Text variant="caption" color={colors.dangerText}>
            {errors.fauna}
          </Text>
        ) : null}
        <Button
          variant="secondary"
          size="md"
          title="Adicionar animal"
          icon={<Plus size={16} color={colors.primary} />}
          onPress={() => setFauna((cur) => [...cur, { species: '', quantity: 1 }])}
        />
      </Section>

      <Section title="Flora">
        {flora.map((f, i) => (
          <View key={i} style={[styles.entryRow, { borderColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Input
                label="Planta"
                value={f.plant}
                onChangeText={(v) => setFloraEntry(i, { plant: v })}
                placeholder="Ex.: Anubias"
              />
            </View>
            <View style={{ width: 76, marginLeft: 8 }}>
              <Input
                label="Qtd."
                value={String(f.quantity)}
                onChangeText={(v) =>
                  setFloraEntry(i, { quantity: Number(v.replace(',', '.')) || 0 })
                }
                keyboardType="numeric"
              />
            </View>
            <TouchableOpacity
              onPress={() => setFlora((cur) => cur.filter((_, j) => j !== i))}
              accessibilityRole="button"
              accessibilityLabel="Remover planta"
              style={[styles.removeBtn, { borderColor: colors.border }]}
            >
              <X size={16} color={colors.textMuted} />
            </TouchableOpacity>
          </View>
        ))}
        {errors.flora ? (
          <Text variant="caption" color={colors.dangerText}>
            {errors.flora}
          </Text>
        ) : null}
        <Button
          variant="secondary"
          size="md"
          title="Adicionar planta"
          icon={<Plus size={16} color={colors.primary} />}
          onPress={() => setFlora((cur) => [...cur, { plant: '', quantity: 1 }])}
        />
      </Section>

      <Section title="Equipamentos">
        <View
          style={[
            styles.equipCard,
            { borderColor: colors.cardBorder, backgroundColor: colors.surfaceElevated },
          ]}
        >
          <View style={styles.equipItem}>
            <Text variant="body" color={colors.textPrimary}>
              Filtragem
            </Text>
            <Toggle value={hasFilter} onValueChange={setHasFilter} accessibilityLabel="Filtragem" />
          </View>
          {filterChips}
        </View>
        <View
          style={[
            styles.equipCard,
            { borderColor: colors.cardBorder, backgroundColor: colors.surfaceElevated },
          ]}
        >
          <View style={styles.equipItem}>
            <Text variant="body" color={colors.textPrimary}>
              Iluminação
            </Text>
            <Toggle value={hasLight} onValueChange={setHasLight} accessibilityLabel="Iluminação" />
          </View>
          {lightChips}
        </View>
        <View
          style={[
            styles.equipCard,
            { borderColor: colors.cardBorder, backgroundColor: colors.surfaceElevated },
          ]}
        >
          <View style={styles.equipItem}>
            <Text variant="body" color={colors.textPrimary}>
              Aquecedor / Termostato
            </Text>
            <Toggle value={heater} onValueChange={setHeater} accessibilityLabel="Aquecedor" />
          </View>
        </View>
        <View
          style={[
            styles.equipCard,
            { borderColor: colors.cardBorder, backgroundColor: colors.surfaceElevated },
          ]}
        >
          <View style={styles.equipItem}>
            <Text variant="body" color={colors.textPrimary}>
              CO₂
            </Text>
            <Toggle value={co2} onValueChange={setCo2} accessibilityLabel="CO2" />
          </View>
        </View>
      </Section>

      <Section title="Revisão">
        <ReviewRow
          label="Aquário"
          value={`${name.trim() || '—'} · ${AQUARIUM_TYPE_OPTIONS.find((o) => o.value === type)?.label}`}
        />
        <ReviewRow
          label="Capacidade"
          value={`${formatLiter(gross)} L brutos · ${formatLiter(usable)} L úteis`}
        />
        {fauna.filter((f) => f.species.trim() && f.quantity > 0).length > 0 && (
          <ReviewRow
            label="Fauna"
            value={fauna
              .filter((f) => f.species.trim() && f.quantity > 0)
              .map((f) => `${f.quantity} × ${f.species.trim()}`)
              .join(', ')}
          />
        )}
        {flora.filter((f) => f.plant.trim() && f.quantity > 0).length > 0 && (
          <ReviewRow
            label="Flora"
            value={flora
              .filter((f) => f.plant.trim() && f.quantity > 0)
              .map((f) => `${f.quantity} × ${f.plant.trim()}`)
              .join(', ')}
          />
        )}
        <ReviewRow
          label="Equipamentos"
          value={
            [
              hasFilter ? `Filtro (${filtration || 'Interno'})` : null,
              hasLight ? `Iluminação (${lighting || 'LED'})` : null,
              heater ? 'Aquecedor' : null,
              co2 ? 'CO₂' : null,
            ]
              .filter(Boolean)
              .join(' · ') || '—'
          }
        />
      </Section>

      <Button
        title={submitLabel}
        onPress={handleSubmit}
        loading={loading}
        variant="primary"
        size="lg"
        icon={submitIcon}
        style={{ marginTop: 4 }}
      />
    </ScrollView>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.reviewRow}>
      <Text variant="bodySmall" color={colors.textSecondary} style={{ width: 110 }}>
        {label}
      </Text>
      <Text variant="bodySmall" color={colors.textPrimary} style={{ flex: 1 }}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 16,
    marginTop: 12,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: 12,
  },
  dimRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  capacity: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 6,
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    paddingBottom: 8,
    marginBottom: 10,
  },
  removeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginLeft: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
    marginBottom: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
  },
  equipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  equipCard: {
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 16,
    marginBottom: 10,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 8,
  },
  notice: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
});
