import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Control, Controller } from 'react-hook-form';
import { Plus, X } from 'reicon-react-native';
import { Button } from '~/components/ui/Button';
import { Card, CardContent, CardHeader } from '~/components/ui/Card';
import { IconButton } from '~/components/ui/IconButton';
import { Input } from '~/components/ui/Input';
import { Text } from '~/components/ui/Text';
import { useTheme } from '~/theme/ThemeContext';
import { typography } from '~/theme';
import type { AquariumFormValues } from '~/schemas/aquariumSchema';

export const MAX_ENTRIES = 30;

type LifePath =
  | `fauna.${number}.species`
  | `fauna.${number}.quantity`
  | `flora.${number}.plant`
  | `flora.${number}.quantity`;

interface LifeEntryRowProps {
  index: number;
  control: Control<AquariumFormValues>;
  arrayName: 'fauna' | 'flora';
  valueKey: 'species' | 'plant';
  fieldLabel: string;
  placeholder: string;
  quantityLabel: string;
  removeLabel: string;
  onRemove: (index: number) => void;
  nameError?: string;
  quantityError?: string;
}

const LifeEntryRow = React.memo(function LifeEntryRow({
  index,
  control,
  arrayName,
  valueKey,
  fieldLabel,
  placeholder,
  quantityLabel,
  removeLabel,
  onRemove,
  nameError,
  quantityError,
}: LifeEntryRowProps) {
  const { colors } = useTheme();
  const namePath = `${arrayName}.${index}.${valueKey}` as LifePath;
  const quantityPath = `${arrayName}.${index}.quantity` as LifePath;

  return (
    <View
      style={[
        styles.entryCard,
        { backgroundColor: colors.surfaceSecondary, borderColor: colors.border },
      ]}
    >
      <View style={styles.entryHeader}>
        <Text variant="caption" color={colors.textFaint}>
          #{String(index + 1).padStart(2, '0')}
        </Text>
        <IconButton
          icon={<X size={16} color={colors.textMuted} />}
          variant="ghost"
          size={30}
          onPress={() => onRemove(index)}
          accessibilityLabel={removeLabel}
        />
      </View>
      <View style={styles.entryRow}>
        <View style={styles.entryName}>
          <Controller
            control={control}
            name={namePath}
            render={({ field: { onChange, onBlur, value }, fieldState }) => (
              <Input
                label={fieldLabel}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={placeholder}
                error={fieldState.error?.message ?? nameError}
              />
            )}
          />
        </View>
        <View style={styles.entryQty}>
          <Controller
            control={control}
            name={quantityPath}
            render={({ field: { onChange, onBlur, value }, fieldState }) => (
              <Input
                label={quantityLabel}
                value={value}
                onChangeText={(text) => onChange(text.replace(/[^0-9]/g, '').slice(0, 4))}
                onBlur={onBlur}
                keyboardType="number-pad"
                inputMode="numeric"
                error={fieldState.error?.message ?? quantityError}
              />
            )}
          />
        </View>
      </View>
    </View>
  );
});

interface LifeEntrySectionProps {
  title: string;
  emptyHint: string;
  addLabel: string;
  removeLabel: string;
  arrayName: 'fauna' | 'flora';
  valueKey: 'species' | 'plant';
  fieldLabel: string;
  placeholder: string;
  quantityLabel?: string;
  control: Control<AquariumFormValues>;
  fields: readonly { id: string }[];
  onAppend: () => void;
  onRemove: (index: number) => void;
  nameError: (index: number) => string | undefined;
  quantityError: (index: number) => string | undefined;
  /**
   * Substitui o botão "Adicionar" padrão (ex.: trigger do autocomplete de espécies).
   * Recebe `disabled` para respeitar o limite de entradas.
   */
  renderAdd?: (props: { disabled: boolean }) => React.ReactNode;
}

export function LifeEntrySection({
  title,
  emptyHint,
  addLabel,
  removeLabel,
  arrayName,
  valueKey,
  fieldLabel,
  placeholder,
  quantityLabel = 'Qtd.',
  control,
  fields,
  onAppend,
  onRemove,
  nameError,
  quantityError,
  renderAdd,
}: LifeEntrySectionProps) {
  const { colors } = useTheme();
  const atCap = fields.length >= MAX_ENTRIES;

  return (
    <Card>
      <CardHeader style={styles.sectionHeader}>
        <Text color={colors.primary} style={styles.sectionLabel}>
          {title}
        </Text>
      </CardHeader>
      <CardContent>
        {fields.length === 0 && !atCap ? (
          <Text variant="caption" color={colors.textFaint} style={styles.emptyHint}>
            {emptyHint}
          </Text>
        ) : null}
        {fields.map((field, i) => (
          <LifeEntryRow
            key={field.id}
            index={i}
            control={control}
            arrayName={arrayName}
            valueKey={valueKey}
            fieldLabel={fieldLabel}
            placeholder={placeholder}
            quantityLabel={quantityLabel}
            removeLabel={removeLabel}
            onRemove={onRemove}
            nameError={nameError(i)}
            quantityError={quantityError(i)}
          />
        ))}
        {atCap ? (
          <Text variant="caption" color={colors.textFaint} style={styles.capHint}>
            Limite de {MAX_ENTRIES} entradas atingido.
          </Text>
        ) : null}
        {renderAdd ? (
          renderAdd({ disabled: atCap })
        ) : (
          <Button
            variant="secondary"
            onPress={onAppend}
            disabled={atCap}
            style={{ alignSelf: 'flex-start' }}
          >
            <Plus size={16} color={colors.primary} />
            <Text>{addLabel}</Text>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    ...typography.tokens.sectionLabel,
    lineHeight: typography.tokens.sectionLabel.fontSize * typography.tokens.sectionLabel.lineHeight,
  },
  sectionHeader: {
    paddingBottom: 16,
  },
  entryCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    paddingBottom: 4,
    marginBottom: 10,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  entryName: {
    flex: 1,
  },
  entryQty: {
    width: 76,
  },
  emptyHint: {
    marginBottom: 8,
  },
  capHint: {
    marginBottom: 8,
  },
});
