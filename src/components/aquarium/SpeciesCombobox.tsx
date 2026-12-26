import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Search, X, Minus, Plus, Leaf, Droplet, AlertTriangle } from 'lucide-react-native';
import { Button } from '~/components/ui/Button';
import { IconButton } from '~/components/ui/IconButton';
import { Input } from '~/components/ui/Input';
import { TextArea } from '~/components/ui/TextArea';
import { Text } from '~/components/ui/Text';
import { Badge } from '~/components/ui/Badge';
import { Spinner } from '~/components/ui/Spinner';
import { EmptyState } from '~/components/ui/EmptyState';
import { List, ListRow } from '~/components/ui/List';
import { Sheet } from '~/components/ui/Sheet';
import { useTheme } from '~/theme/ThemeContext';
import { spacing } from '~/theme';
import {
  Species,
  isWaterCompatible,
  mapAquariumTypeToWater,
  searchSpecies,
  speciesCompatibility,
  SPECIES_CATALOG,
} from '~/utils/speciesCatalog';
import type { AquariumType } from '~/types/aquarium';

export interface SpeciesEntryPicked {
  /** Nome gravado no registro (commonName da espécie). */
  name: string;
  quantity: string;
  /** Referência ao catálogo, quando a espécie existe nele. */
  speciesId?: string;
  notes?: string;
}

interface SpeciesComboboxProps {
  kind: 'fauna' | 'flora';
  aquariumType?: AquariumType;
  triggerLabel: string;
  placeholder: string;
  /** Espécies adicionadas recentemente (atalho no estado vazio). */
  recent?: Species[];
  disabled?: boolean;
  onAdd: (entry: SpeciesEntryPicked) => void;
}

const SEARCH_DEBOUNCE_MS = 140;
const MAX_QUANTITY = 999;
const MAX_NOTES = 200;
// Deve cobrir a duração da animação de fechamento do Sheet, pra não trocar
// o conteúdo (título/view) por baixo enquanto ele ainda está visível.
const CLOSE_ANIM_MS = 250;

type SheetView = 'search' | 'config';

/**
 * Combobox de espécies em bottom-sheet (Modal nativo via Sheet).
 *
 * Fluxo: buscar → reconhecer → configurar (quantidade/observação) → adicionar.
 * Entradas fora do catálogo caem no modo custom ("Adicionar {nome}").
 */
export function SpeciesCombobox({
  kind,
  aquariumType,
  triggerLabel,
  placeholder,
  recent,
  disabled,
  onAdd,
}: SpeciesComboboxProps) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<SheetView>('search');
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selected, setSelected] = useState<Species | null>(null);
  const [customEntry, setCustomEntry] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<TextInput>(null);

  const searchIcon =
    kind === 'flora' ? (
      <Leaf size={16} color={colors.textMuted} />
    ) : (
      <Droplet size={16} color={colors.textMuted} />
    );

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query]);

  // Limpa qualquer timeout de reset pendente ao desmontar, pra não chamar
  // setState num componente já desmontado.
  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    };
  }, []);

  const searching = query !== debouncedQuery;

  const water = useMemo(() => mapAquariumTypeToWater(aquariumType), [aquariumType]);

  const results = useMemo(
    () => searchSpecies(debouncedQuery, { kind, water }).slice(0, 12),
    [debouncedQuery, kind, water]
  );

  const kindRecent = useMemo(() => (recent ?? []).filter((s) => s.kind === kind), [recent, kind]);

  const catalogAll = useMemo(() => {
    const recentIds = new Set(kindRecent.map((s) => s.id));
    const list = SPECIES_CATALOG.filter((s) => s.kind === kind && !recentIds.has(s.id));
    return [...list].sort((a, b) => {
      if (water && water !== 'any') {
        const aOk = isWaterCompatible(water, a.waterType ?? 'any') ? 1 : 0;
        const bOk = isWaterCompatible(water, b.waterType ?? 'any') ? 1 : 0;
        if (aOk !== bOk) return bOk - aOk;
      }
      return a.commonName.localeCompare(b.commonName, 'pt-BR');
    });
  }, [kind, water, kindRecent]);

  const resetFields = () => {
    setQuery('');
    setDebouncedQuery('');
    setSelected(null);
    setCustomEntry(null);
    setQuantity(1);
    setNotes('');
    setSubmitting(false);
    setView('search');
  };

  // Fecha primeiro (a UI visível já refletia o estado anterior) e só depois
  // de a animação terminar limpa os campos — evita o título/conteúdo
  // "piscando" para a view de busca enquanto o sheet ainda está fechando.
  const closeAndReset = () => {
    setOpen(false);
    if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current);
    resetTimeoutRef.current = setTimeout(resetFields, CLOSE_ANIM_MS);
  };

  const openSheet = () => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    Keyboard.dismiss();
    resetFields();
    setOpen(true);
  };

  const handleClose = () => {
    Keyboard.dismiss();
    closeAndReset();
  };

  const isCustom = customEntry !== null;
  const caution =
    !isCustom && selected ? speciesCompatibility(selected, aquariumType) === 'caution' : false;

  const selectSpecies = (species: Species) => {
    (searchInputRef.current as any)?.blur();
    Keyboard.dismiss();
    setSelected(species);
    setCustomEntry(null);
    setQuantity(1);
    setNotes('');
    setView('config');
  };

  const selectCustom = (name: string) => {
    (searchInputRef.current as any)?.blur();
    Keyboard.dismiss();
    setSelected(null);
    setCustomEntry(name);
    setQuantity(1);
    setNotes('');
    setView('config');
  };

  const cancelConfig = () => {
    Keyboard.dismiss();
    setSelected(null);
    setCustomEntry(null);
    setQuantity(1);
    setNotes('');
    setView('search');
  };

  const clampQty = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, n));

  const confirmAdd = () => {
    if (submitting) return; // evita duplo toque disparando onAdd duas vezes
    const name = customEntry ?? selected?.commonName;
    if (!name) return;
    setSubmitting(true);
    Keyboard.dismiss();
    onAdd({
      name,
      quantity: String(clampQty(quantity)),
      speciesId: selected?.id,
      notes: notes.trim().length > 0 ? notes.trim() : undefined,
    });
    closeAndReset();
  };

  const hasQuery = debouncedQuery.trim().length > 0;
  const typedName = debouncedQuery.trim();
  const isSearching = searching && query.trim().length > 0;

  return (
    <>
      <Button
        variant="secondary"
        disabled={disabled}
        onPress={openSheet}
        style={{ alignSelf: 'flex-start' }}
      >
        {searchIcon}
        <Text>{triggerLabel}</Text>
      </Button>
      <Sheet
        visible={open}
        onClose={handleClose}
        title={
          view === 'search'
            ? kind === 'fauna'
              ? 'Adicionar animal'
              : 'Adicionar planta'
            : 'Confirmar adição'
        }
        maxHeight="80%"
      >
        <View style={styles.panel}>
          {view === 'search' ? (
            <>
              <View style={styles.searchTopRow}>
                <IconButton
                  icon={<X size={16} color={colors.textMuted} />}
                  size={30}
                  variant="ghost"
                  onPress={handleClose}
                  accessibilityLabel="Fechar"
                />
              </View>
              <Input
                ref={searchInputRef}
                value={query}
                onChangeText={setQuery}
                placeholder={placeholder}
                leftIcon={searchIcon}
                maxLength={60}
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
                onSubmitEditing={Keyboard.dismiss}
                containerStyle={styles.searchField}
                rightIcon={
                  query.length > 0 ? (
                    <Pressable
                      onPress={() => {
                        setQuery('');
                        setDebouncedQuery('');
                      }}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Limpar busca"
                    >
                      <X size={14} color={colors.textMuted} />
                    </Pressable>
                  ) : undefined
                }
              />
              <ScrollView
                style={styles.contentScroll}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="always"
                showsVerticalScrollIndicator={false}
              >
                {!hasQuery ? (
                  <>
                    {kindRecent.length > 0 ? (
                      <>
                        <Text
                          variant="microCaps"
                          color={colors.textFaint}
                          style={styles.sectionLabel}
                        >
                          Recentes
                        </Text>
                        <List gap={0}>
                          {kindRecent.map((s) => (
                            <SpeciesRow
                              key={s.id}
                              species={s}
                              aquariumType={aquariumType}
                              onPress={() => selectSpecies(s)}
                            />
                          ))}
                        </List>
                      </>
                    ) : null}
                    <Text
                      variant="microCaps"
                      color={colors.textFaint}
                      style={[
                        styles.sectionLabel,
                        kindRecent.length > 0 && styles.sectionLabelSpaced,
                      ]}
                    >
                      Todos
                    </Text>
                    <List gap={0}>
                      {catalogAll.map((s) => (
                        <SpeciesRow
                          key={s.id}
                          species={s}
                          aquariumType={aquariumType}
                          onPress={() => selectSpecies(s)}
                        />
                      ))}
                    </List>
                  </>
                ) : isSearching ? (
                  <View style={styles.loading}>
                    <Spinner />
                    <Text variant="caption" color={colors.textFaint} style={{ marginTop: 6 }}>
                      Buscando...
                    </Text>
                  </View>
                ) : (
                  <>
                    {results.length === 0 ? (
                      <EmptyState
                        icon={<Search size={22} color={colors.textMuted} />}
                        title="Nenhuma espécie encontrada"
                        message="Confira o nome ou adicione a espécie manualmente."
                      />
                    ) : (
                      <>
                        <Text
                          variant="caption"
                          color={colors.textFaint}
                          accessibilityLiveRegion="polite"
                          style={styles.count}
                        >
                          {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
                        </Text>
                        <List gap={0}>
                          {results.map((s) => (
                            <SpeciesRow
                              key={s.id}
                              species={s}
                              aquariumType={aquariumType}
                              onPress={() => selectSpecies(s)}
                            />
                          ))}
                        </List>
                      </>
                    )}
                    {typedName.length > 0 ? (
                      <Pressable
                        style={({ pressed }) => [
                          styles.customAdd,
                          pressed && styles.customAddPressed,
                        ]}
                        onPress={() => selectCustom(typedName)}
                        accessibilityRole="button"
                        accessibilityLabel={`Adicionar ${typedName} mesmo assim`}
                      >
                        <Plus size={16} color={colors.primary} />
                        <Text
                          variant="bodySmall"
                          color={colors.primary}
                          numberOfLines={1}
                          style={styles.customAddText}
                        >
                          Não encontrou? Adicionar &quot;{typedName}&quot;
                        </Text>
                      </Pressable>
                    ) : null}
                  </>
                )}
              </ScrollView>
            </>
          ) : (
            <ScrollView
              style={styles.configScroll}
              contentContainerStyle={styles.content}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text
                variant="h3"
                color={colors.textPrimary}
                numberOfLines={1}
                style={styles.configName}
              >
                {customEntry ?? selected?.commonName}
              </Text>
              {isCustom ? (
                <Text variant="caption" color={colors.textFaint} style={styles.customHint}>
                  &quot;{customEntry}&quot; não está no catálogo — será adicionada com esse nome.
                </Text>
              ) : (
                <View style={styles.configMeta}>
                  {selected ? (
                    <Text
                      variant="bodySmall"
                      color={colors.textSecondary}
                      numberOfLines={1}
                      style={styles.configSciName}
                    >
                      {selected.scientificName}
                    </Text>
                  ) : null}
                  {caution ? (
                    <Badge variant="warning" size="sm">
                      <AlertTriangle size={12} color={colors.warning} />
                      Atenção
                    </Badge>
                  ) : null}
                </View>
              )}

              <Text variant="bodySmall" className="mb-1.5 font-medium text-foreground/70">
                Quantidade
              </Text>
              <View style={styles.stepper}>
                <IconButton
                  icon={<Minus size={18} color={colors.textSecondary} />}
                  variant="outline"
                  size={40}
                  disabled={quantity <= 1}
                  onPress={() => setQuantity((q) => clampQty(q - 1))}
                  accessibilityLabel="Diminuir quantidade"
                />
                <Text
                  variant="h3"
                  style={styles.qtyValue}
                  color={colors.textPrimary}
                  accessibilityLiveRegion="polite"
                >
                  {quantity}
                </Text>
                <IconButton
                  icon={<Plus size={18} color={colors.textSecondary} />}
                  variant="outline"
                  size={40}
                  disabled={quantity >= MAX_QUANTITY}
                  onPress={() => setQuantity((q) => clampQty(q + 1))}
                  accessibilityLabel="Aumentar quantidade"
                />
              </View>

              <TextArea
                label="Observação"
                placeholder="Opcional"
                value={notes}
                onChangeText={setNotes}
                maxLength={MAX_NOTES}
                containerStyle={styles.notesField}
              />

              <View style={styles.actions}>
                <Button
                  variant="ghost"
                  onPress={cancelConfig}
                  disabled={submitting}
                  style={styles.actionBtn}
                >
                  <Text color={colors.textSecondary}>Cancelar</Text>
                </Button>
                <Button
                  onPress={confirmAdd}
                  loading={submitting}
                  disabled={submitting}
                  style={styles.actionBtn}
                >
                  <Text>Adicionar</Text>
                </Button>
              </View>
            </ScrollView>
          )}
        </View>
      </Sheet>
    </>
  );
}

function SpeciesRow({
  species,
  aquariumType,
  onPress,
}: {
  species: Species;
  aquariumType?: AquariumType;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const caution = speciesCompatibility(species, aquariumType) === 'caution';
  const Icon = species.kind === 'flora' ? Leaf : Droplet;
  return (
    <ListRow
      icon={<Icon size={16} color={species.kind === 'flora' ? colors.success : colors.primary} />}
      iconBg={species.kind === 'flora' ? colors.successBg : colors.primarySubtle}
      title={species.commonName}
      subtitle={species.scientificName}
      trailing={
        caution ? (
          <Badge variant="warning" size="sm">
            <AlertTriangle size={12} color={colors.warning} />
            Atenção
          </Badge>
        ) : undefined
      }
      onPress={onPress}
      accessibilityLabel={`${species.commonName}, ${species.scientificName}${caution ? ', atenção' : ''}`}
    />
  );
}

const styles = StyleSheet.create({
  panel: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[2],
  },
  searchTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing[1],
  },
  searchField: {
    marginBottom: spacing[2],
  },
  contentScroll: {
    flexShrink: 1,
  },
  configScroll: {
    flexShrink: 1,
  },
  content: {
    paddingBottom: spacing[4],
  },
  loading: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  count: {
    marginBottom: 4,
    marginLeft: 2,
    marginTop: 6,
  },
  sectionLabel: {
    marginBottom: 4,
    marginLeft: 2,
    marginTop: 8,
  },
  sectionLabelSpaced: {
    marginTop: 16,
  },
  customAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  customAddPressed: {
    opacity: 0.6,
  },
  customAddText: {
    flex: 1,
  },
  configName: {
    marginTop: spacing[1],
  },
  customHint: {
    marginLeft: 2,
    marginBottom: 12,
    marginTop: 4,
  },
  configMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
    marginBottom: 12,
  },
  configSciName: {
    flex: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 12,
  },
  qtyValue: {
    minWidth: 48,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  notesField: {
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
  },
});
