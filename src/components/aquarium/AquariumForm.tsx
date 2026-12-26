import React, { useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  TouchableOpacity,
  StyleSheet,
  Image as RNImage,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import {
  useForm,
  Controller,
  useFieldArray,
  Control,
  UseFormWatch,
  useWatch,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Camera, ChevronRight, Image as ImageIcon } from 'reicon-react-native';
import { Input } from '~/components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectOption,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/Select';
import { Switch } from '~/components/ui/Switch';
import { Button } from '~/components/ui/Button';
import { Sheet } from '~/components/ui/Sheet';
import { Card, CardContent, CardHeader } from '~/components/ui/Card';
import { ListCard } from '~/components/ui/ListCard';
import { List, ListRow } from '~/components/ui/List';
import { Text } from '~/components/ui/Text';
import { LifeEntrySection } from './LifeEntrySection';
import { useTheme } from '~/theme/ThemeContext';
import { spacing, typography } from '~/theme';
import { Aquarium, AquariumInput, FaunaEntry, FloraEntry } from '~/types/aquarium';
import { aquariumFormSchema, AquariumFormValues } from '~/schemas/aquariumSchema';
import {
  calculateGrossVolume,
  calculateUsableVolume,
  formatLiter,
} from '~/utils/aquariumCapacity';

export const AQUARIUM_TYPE_OPTIONS: SelectOption[] = [
  { label: 'Água doce', value: 'freshwater' },
  { label: 'Marinho', value: 'saltwater' },
  { label: 'Salobra', value: 'brackish' },
  { label: 'Paludário', value: 'paludarium' },
  { label: 'Ripário', value: 'riparium' },
  { label: 'Vivário', value: 'vivarium' },
];

const FILTRATION_OPTIONS: SelectOption[] = [
  { label: 'Interno', value: 'Interno' },
  { label: 'Hang-on', value: 'Hang-on' },
  { label: 'Canister', value: 'Canister' },
  { label: 'Esponja', value: 'Esponja' },
  { label: 'Sump', value: 'Sump' },
];
const LIGHTING_OPTIONS: SelectOption[] = [
  { label: 'LED', value: 'LED' },
  { label: 'RGB', value: 'RGB' },
  { label: 'T5', value: 'T5' },
  { label: 'HQI', value: 'HQI' },
];

interface AquariumFormProps {
  initial?: Aquarium | null;
  onSubmit: (data: AquariumInput) => void;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  loading?: boolean;
  /** Chama onScrollChange quando o conteúdo rola para fora do topo. */
  onScrollChange?: (scrolled: boolean) => void;
}

const num = (v: string): number => {
  const n = Number(String(v).replace(',', '.'));
  return Number.isNaN(n) ? 0 : n;
};

function buildDefaultValues(initial?: Aquarium | null): AquariumFormValues {
  const dim = initial?.dimensions;
  const fauna: FaunaEntry[] = initial?.fauna ?? [];
  const flora: FloraEntry[] = initial?.flora ?? [];
  return {
    name: initial?.name ?? '',
    type: initial?.type ?? 'freshwater',
    length: dim ? String(dim.length ?? '') : '',
    width: dim ? String(dim.width ?? '') : '',
    height: dim ? String(dim.height ?? '') : '',
    substrateHeight: dim && dim.substrateHeight ? String(dim.substrateHeight) : '',
    hasFilter: !!initial?.filtration,
    filtration: initial?.filtration ?? 'Interno',
    hasLight: !!initial?.lighting,
    lighting: initial?.lighting ?? 'LED',
    heater: !!initial?.heater,
    co2: !!initial?.co2,
    fauna: fauna.map((f) => ({
      species: f.species,
      quantity: String(f.quantity),
      speciesId: f.speciesId,
      notes: f.notes,
    })),
    flora: flora.map((f) => ({
      plant: f.plant,
      quantity: String(f.quantity),
      speciesId: f.speciesId,
      notes: f.notes,
    })),
  };
}

function toAquariumInput(values: AquariumFormValues, photo: string): AquariumInput {
  const length = num(values.length);
  const width = num(values.width);
  const height = num(values.height);
  const substrateHeight = values.substrateHeight.trim() === '' ? 0 : num(values.substrateHeight);
  const gross = calculateGrossVolume(length, width, height);
  const usable =
    substrateHeight >= 0 && substrateHeight < height
      ? calculateUsableVolume(length, width, height, substrateHeight)
      : null;

  return {
    name: values.name,
    type: values.type,
    volume: gross,
    usableVolume: usable ?? undefined,
    photo: photo || undefined,
    dimensions: { length, width, height, substrateHeight },
    filtration: values.hasFilter ? values.filtration || 'Interno' : undefined,
    lighting: values.hasLight ? values.lighting || 'LED' : undefined,
    co2: values.co2 || undefined,
    heater: values.heater || undefined,
    fauna:
      values.fauna.length > 0
        ? values.fauna.map((f) => ({
            species: f.species.trim(),
            quantity: Math.round(num(f.quantity)),
            speciesId: f.speciesId,
            notes: f.notes?.trim() || undefined,
          }))
        : undefined,
    flora:
      values.flora.length > 0
        ? values.flora.map((f) => ({
            plant: f.plant.trim(),
            quantity: Math.round(num(f.quantity)),
            speciesId: f.speciesId,
            notes: f.notes?.trim() || undefined,
          }))
        : undefined,
  };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <Card>
      <CardHeader style={styles.sectionHeader}>
        <Text color={colors.primary} style={styles.sectionLabel}>
          {title}
        </Text>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function EquipSection({
  control,
  watch,
}: {
  control: Control<AquariumFormValues>;
  watch: UseFormWatch<AquariumFormValues>;
}) {
  const { colors } = useTheme();

  const row = (label: string, name: 'hasFilter' | 'hasLight' | 'heater' | 'co2', a11y: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange } }) => (
        <ListRow
          title={label}
          trailing={<Switch checked={value} onCheckedChange={onChange} accessibilityLabel={a11y} />}
        />
      )}
    />
  );

  const selectField = (
    name: 'filtration' | 'lighting',
    options: SelectOption[],
    placeholder: string,
    label: string
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange } }) => (
        <View style={styles.selectWrap}>
          <Text variant="bodySmall" color={colors.textSecondary}>
            {label}
          </Text>
          <Select
            value={options.find((o) => o.value === value)}
            onValueChange={(opt) => opt && onChange(opt.value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((o) => (
                <SelectItem key={o.value} value={o.value} label={o.label} />
              ))}
            </SelectContent>
          </Select>
        </View>
      )}
    />
  );

  return (
    <View>
      <List gap={0}>
        {row('Filtragem', 'hasFilter', 'Filtragem')}
        {watch('hasFilter')
          ? selectField(
              'filtration',
              FILTRATION_OPTIONS,
              'Selecione a filtragem',
              'Tipo de filtragem'
            )
          : null}
        {row('Iluminação', 'hasLight', 'Iluminação')}
        {watch('hasLight')
          ? selectField(
              'lighting',
              LIGHTING_OPTIONS,
              'Selecione a iluminação',
              'Tipo de iluminação'
            )
          : null}
        {row('Aquecedor / Termostato', 'heater', 'Aquecedor')}
        {row('CO₂', 'co2', 'CO2')}
      </List>
      <Text variant="caption" color={colors.textFaint} className="px-2">
        Use o interruptor para ligar/desligar. Filtragem e iluminação têm opções quando ativas.
      </Text>
    </View>
  );
}

function CapacityPreview({ control }: { control: Control<AquariumFormValues> }) {
  const { colors } = useTheme();
  const length = num(useWatch({ control, name: 'length' }));
  const width = num(useWatch({ control, name: 'width' }));
  const height = num(useWatch({ control, name: 'height' }));
  const substrate = num(useWatch({ control, name: 'substrateHeight' }));

  const gross =
    length > 0 && width > 0 && height > 0 ? calculateGrossVolume(length, width, height) : 0;
  const usable =
    substrate > 0 && substrate < height
      ? calculateUsableVolume(length, width, height, substrate)
      : 0;

  return (
    <View
      style={[
        styles.capacityCard,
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
  );
}

export function AquariumForm({
  initial,
  onSubmit,
  submitLabel,
  submitIcon,
  loading,
  onScrollChange,
}: AquariumFormProps) {
  const { colors } = useTheme();
  const [photo, setPhoto] = useState(initial?.photo ?? '');
  const [photoSheetVisible, setPhotoSheetVisible] = useState(false);
  const defaults = useMemo(() => buildDefaultValues(initial), [initial]);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<AquariumFormValues>({
    resolver: zodResolver(aquariumFormSchema),
    defaultValues: defaults,
    mode: 'onSubmit',
  });

  const {
    fields: faunaFields,
    append: appendFauna,
    remove: removeFauna,
  } = useFieldArray({ control, name: 'fauna' });
  const {
    fields: floraFields,
    append: appendFlora,
    remove: removeFlora,
  } = useFieldArray({ control, name: 'flora' });

  const pickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Habilite o acesso à galeria para escolher uma foto.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) setPhoto(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Habilite a câmera para fotografar o aquário.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) setPhoto(result.assets[0].uri);
  };

  const pickPhoto = () => setPhotoSheetVisible(true);

  const photoSourceOptions = [
    {
      key: 'gallery',
      title: 'Importar da galeria',
      subtitle: 'Escolher uma foto existente',
      icon: <ImageIcon size={16} color={colors.textMuted} />,
      onPress: pickFromLibrary,
    },
    {
      key: 'camera',
      title: 'Câmera',
      subtitle: 'Tirar uma nova foto',
      icon: <Camera size={16} color={colors.textMuted} />,
      onPress: takePhoto,
    },
    {
      key: 'none',
      title: 'Sem foto',
      subtitle: 'Remover a foto atual',
      icon: <X size={16} color={colors.textMuted} />,
      onPress: () => setPhoto(''),
    },
  ];

  const faunaError = (i: number, key: 'species' | 'quantity') =>
    (
      errors.fauna?.[i] as
        { species?: { message?: string }; quantity?: { message?: string } } | undefined
    )?.[key]?.message;
  const floraError = (i: number, key: 'plant' | 'quantity') =>
    (
      errors.flora?.[i] as
        { plant?: { message?: string }; quantity?: { message?: string } } | undefined
    )?.[key]?.message;

  return (
    <ScrollView
      style={{ flex: 1 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="always"
      scrollEventThrottle={32}
      onScroll={({ nativeEvent }) => onScrollChange?.(nativeEvent.contentOffset.y > 0)}
      contentContainerStyle={styles.content}
    >
      <Section title="Informações">
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Nome do aquário"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder="Ex.: Aquário Nature"
              error={errors.name?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="type"
          render={({ field: { onChange, value } }) => (
            <View style={styles.typeField}>
              <Text variant="bodySmall" color={colors.textSecondary}>
                Tipo de aquário
              </Text>
              <Select
                value={AQUARIUM_TYPE_OPTIONS.find((o) => o.value === value)}
                onValueChange={(opt) => opt && onChange(opt.value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent>
                  {AQUARIUM_TYPE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} label={o.label} />
                  ))}
                </SelectContent>
              </Select>
            </View>
          )}
        />
      </Section>

      <Section title="Foto">
        {photo ? (
          <View style={styles.photoWrap}>
            <RNImage
              source={{ uri: photo }}
              style={[styles.photoPreview, { borderColor: colors.border }]}
              resizeMode="cover"
            />
            <View style={styles.photoActions}>
              <Button variant="ghost" onPress={pickPhoto}>
                <Camera size={16} color={colors.primary} />
                <Text color={colors.primary}>Trocar</Text>
              </Button>
              <Button variant="ghost" onPress={() => setPhoto('')}>
                <X size={16} color={colors.danger} />
                <Text color={colors.danger}>Remover</Text>
              </Button>
            </View>
          </View>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Adicionar foto"
            onPress={pickPhoto}
            style={styles.photoEmpty}
          >
            <LinearGradient
              colors={[colors.surfaceSecondary, colors.surfaceHover]}
              style={styles.photoEmptyGradient}
            >
              <ImageIcon size={28} color={colors.textMuted} />
              <Text variant="bodySmall" color={colors.textSecondary} style={{ marginTop: 8 }}>
                Adicionar uma foto
              </Text>
            </LinearGradient>
          </Pressable>
        )}
      </Section>

      <Section title="Dimensões">
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="length"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Comprimento (cm)"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  error={errors.length?.message}
                />
              )}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="width"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Largura (cm)"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  error={errors.width?.message}
                />
              )}
            />
          </View>
        </View>
        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="height"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Altura (cm)"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  error={errors.height?.message}
                />
              )}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Controller
              control={control}
              name="substrateHeight"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Substrato (cm)"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  keyboardType="numeric"
                  error={errors.substrateHeight?.message}
                />
              )}
            />
          </View>
        </View>

        <CapacityPreview control={control} />
      </Section>

      <LifeEntrySection
        title="Fauna"
        emptyHint="Nenhum animal adicionado ainda."
        addLabel="Adicionar animal"
        removeLabel="Remover animal"
        arrayName="fauna"
        valueKey="species"
        fieldLabel="Espécie"
        placeholder="Ex.: Mato Grosso"
        control={control}
        fields={faunaFields}
        onAppend={() => appendFauna({ species: '', quantity: '' })}
        onRemove={removeFauna}
        nameError={(i) => faunaError(i, 'species')}
        quantityError={(i) => faunaError(i, 'quantity')}
      />

      <LifeEntrySection
        title="Flora"
        emptyHint="Nenhuma planta adicionada ainda."
        addLabel="Adicionar planta"
        removeLabel="Remover planta"
        arrayName="flora"
        valueKey="plant"
        fieldLabel="Planta"
        placeholder="Ex.: Anubias"
        control={control}
        fields={floraFields}
        onAppend={() => appendFlora({ plant: '', quantity: '' })}
        onRemove={removeFlora}
        nameError={(i) => floraError(i, 'plant')}
        quantityError={(i) => floraError(i, 'quantity')}
      />

      <Section title="Equipamentos">
        <EquipSection control={control} watch={watch} />
      </Section>

      <Button
        onPress={() => handleSubmit((values) => onSubmit(toAquariumInput(values, photo)))()}
        loading={loading}
        size="lg"
        style={[styles.submitBtn, { width: '100%' }]}
      >
        {submitIcon}
        <Text>{submitLabel}</Text>
      </Button>

      <Sheet
        visible={photoSheetVisible}
        onClose={() => setPhotoSheetVisible(false)}
      >
        <View style={styles.sheetListWrap}>
          <ListCard style={{ backgroundColor: colors.surfaceSecondary,}}>
            <ListCard.Body>
              {photoSourceOptions.map((option, i) => {
                const accessibilityLabel = [option.title,]
                  .filter(Boolean)
                  .join('. ');
                return (
                  <TouchableOpacity
                    key={option.key}
                    accessibilityRole="button"
                    accessibilityLabel={accessibilityLabel}
                    onPress={() => {
                      setPhotoSheetVisible(false);
                      option.onPress();
                    }}
                    activeOpacity={0.6}
                    style={[
                      styles.photoSourceRow,
                      i > 0 && { borderTopWidth: 1, borderTopColor: colors.cardBorder },
                    ]}
                  >
                    <View style={styles.photoSourceRowLines}>
                      <Text style={[styles.photoSourceRowTitle, { color: colors.textPrimary }]}>
                        {option.title}
                      </Text>
                      {option.subtitle ? (
                        <Text style={[styles.photoSourceRowSubtitle, { color: colors.textMuted }]}>
                          {option.subtitle}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.photoSourceRowTrailingWrap}>
                      <ChevronRight size={14} color={colors.textMuted} />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ListCard.Body>
          </ListCard>
        </View>
      </Sheet>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 16,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  typeField: {
    marginBottom: spacing[4],
    gap: 6,
  },
  sectionLabel: {
    ...typography.tokens.sectionLabel,
    lineHeight: typography.tokens.sectionLabel.fontSize * typography.tokens.sectionLabel.lineHeight,
  },
  sectionHeader: {
    paddingBottom: 16,
  },
  capacityCard: {
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectWrap: {
    marginVertical: 8,
    gap: 6,
    paddingLeft: spacing[2],
  },
  photoWrap: {
    gap: 16,
  },
  photoPreview: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 8,
  },
  photoEmpty: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  photoEmptyGradient: {
    minHeight: 120,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  sheetListWrap: {
    paddingHorizontal: spacing[4],
  },
  photoSourceHeaderTitle: {
    fontWeight: '600',
    fontSize: 16,
  },
  photoSourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    paddingVertical: 16,
  },
  photoSourceRowIcon: {
    width: 32,
    alignItems: 'center',
  },
  photoSourceRowLines: {
    flex: 1,
    gap: 4,
  },
  photoSourceRowTitle: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  photoSourceRowSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  photoSourceRowTrailingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  submitBtn: {
    marginTop: 16,
    marginBottom: 16,
  },
});
