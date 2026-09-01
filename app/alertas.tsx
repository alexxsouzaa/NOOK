import React, { useState } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../src/components/ui/Screen';
import { TopBar } from '../src/components/ui/TopBar';
import { Text } from '../src/components/ui/Text';
import { Badge } from '../src/components/ui/Badge';
import { Button } from '../src/components/ui/Button';
import { SectionHeader } from '../src/components/ui/SectionHeader';
import { Skeleton } from '../src/components/ui/Skeleton';
import { EmptyState } from '../src/components/ui/EmptyState';
import { useTheme } from '../src/theme/ThemeContext';
import { radius } from '../src/theme';
import { useAquariums } from '../src/hooks/useAquariums';
import { useRealAlerts, RealAlert } from '../src/hooks/useRealAlerts';
import { useSettings } from '../src/hooks/useSettings';
import { useTopBarScroll } from '../src/hooks/useTopBarScroll';
import { AlertTriangle, XCircle, CheckCircle, BellRing, Plus } from 'reicon-react-native';

function formatRelative(dateStr: string): string {
  const d = new Date(dateStr);
  const diffHours = Math.floor((new Date().getTime() - d.getTime()) / 3600000);
  if (diffHours < 1) return 'Agora';
  if (diffHours < 24) return `há ${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Ontem';
  return `há ${diffDays}d`;
}

function alertKey(a: RealAlert): string {
  return `${a.aquariumId}:${a.parameter}`;
}

function AlertsSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ padding: 16, gap: 12 }}>
      {Array.from({ length: 3 }).map((_, i) => (
        <View
          key={i}
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 14,
            gap: 8,
          }}
        >
          <Skeleton width="45%" height={14} borderRadius={6} />
          <Skeleton width="60%" height={18} borderRadius={6} />
          <Skeleton width="80%" height={12} borderRadius={6} />
        </View>
      ))}
    </View>
  );
}

export default function AlertasScreen() {
  const { colors, isDark } = useTheme();
  const { data: aquariums, isLoading: loadingAquariums } = useAquariums();
  const { alerts, done } = useRealAlerts();
  const { settings } = useSettings();
  const { scrolled, onScroll } = useTopBarScroll();
  const [ackKeys, setAckKeys] = useState<string[]>([]);

  const isAcked = (a: RealAlert) => ackKeys.includes(alertKey(a));
  const active = alerts.filter((a) => !isAcked(a));
  const resolved = alerts.filter((a) => isAcked(a));

  const acknowledge = (a: RealAlert) => setAckKeys((prev) => [...prev, alertKey(a)]);

  const renderAlert = (a: RealAlert) => {
    const color = a.severity === 'danger' ? colors.danger : colors.warning;
    const textColor =
      a.severity === 'danger'
        ? isDark
          ? colors.danger
          : colors.dangerText
        : isDark
          ? colors.warning
          : colors.warningText;

    return (
      <View
        key={alertKey(a)}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.cardHeader}>
          <View
            style={[
              styles.icon,
              { backgroundColor: a.severity === 'danger' ? colors.dangerBg : colors.warningBg },
            ]}
          >
            {a.severity === 'danger' ? (
              <XCircle size={20} color={color} />
            ) : (
              <AlertTriangle size={20} color={color} />
            )}
          </View>
          <View style={styles.cardTitleBlock}>
            <Text variant="bodySmall" color={colors.textPrimary} style={{ fontWeight: '600' }}>
              {a.aquarium}
            </Text>
            <Text variant="caption" color={colors.textMuted}>
              {formatRelative(a.at)}
            </Text>
          </View>
          <Badge variant={a.severity === 'danger' ? 'danger' : 'warning'}>
            {a.severity === 'danger' ? 'Crítico' : 'Atenção'}
          </Badge>
        </View>

        <View style={styles.paramRow}>
          <Text variant="bodySmall" color={colors.textSecondary} style={{ fontWeight: '500' }}>
            {a.parameter}
          </Text>
          <Text style={[styles.value, { color: textColor, fontFamily: 'monospace' }]}>
            {a.value}
            {a.unit}
          </Text>
        </View>
        <Text variant="caption" color={colors.textMuted}>
          {a.limitText}
        </Text>

        {!isAcked(a) && (
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Reconhecer alerta"
            onPress={() => acknowledge(a)}
            style={[styles.ackBtn, { borderColor: colors.border }]}
          >
            <CheckCircle size={16} color={colors.primary} />
            <Text variant="caption" color={colors.primary} style={{ fontWeight: '600' }}>
              Reconhecer
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  if (loadingAquariums) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Alertas" scrolled={scrolled} />
        <AlertsSkeleton />
      </Screen>
    );
  }

  if (!aquariums || aquariums.length === 0) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Alertas" scrolled={scrolled} />
        <EmptyState
          icon={<BellRing size={40} color={colors.textMuted} />}
          title="Nenhum aquário cadastrado"
          message="Cadastre um aquário e registre medições para acompanhar os alertas por parâmetro."
          action={
            <Button
              title="Criar aquário"
              onPress={() => router.push('/criar-aquario')}
              variant="primary"
              icon={<Plus size={18} color={colors.onPrimary} />}
            />
          }
        />
      </Screen>
    );
  }

  if (!done) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Alertas" scrolled={scrolled} />
        <AlertsSkeleton />
      </Screen>
    );
  }

  if (!settings.alertParams) {
    return (
      <Screen padding={false} safeArea={false}>
        <TopBar title="Alertas" scrolled={scrolled} />
        <EmptyState
          icon={<BellRing size={40} color={colors.textMuted} />}
          title="Alertas desativados"
          message="Ative os alertas de parâmetros em Configurações para ver as notificações por aqui."
        />
      </Screen>
    );
  }

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Alertas" scrolled={scrolled} />

      {alerts.length === 0 ? (
        <EmptyState
          icon={<AlertTriangle size={40} color={colors.textMuted} />}
          title="Nenhum alerta"
          message="Todos os parâmetros estão dentro da faixa ideal. Continue acompanhando!"
        />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={onScroll}
          contentContainerStyle={styles.content}
        >
          <View style={styles.section}>
            <SectionHeader
              title="Ativos"
              variant="bodySmall"
              trailing={
                <Badge variant={active.length > 0 ? 'danger' : 'neutral'}>{active.length}</Badge>
              }
            />
            {active.length === 0 ? (
              <View style={styles.inlineEmpty}>
                <Text variant="bodySmall" color={colors.textMuted}>
                  Nenhum alerta ativo
                </Text>
              </View>
            ) : (
              active.map(renderAlert)
            )}
          </View>

          {resolved.length > 0 && (
            <View style={styles.section}>
              <SectionHeader
                title="Reconhecidos"
                variant="bodySmall"
                trailing={<Badge variant="neutral">{resolved.length}</Badge>}
              />
              {resolved.map(renderAlert)}
            </View>
          )}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitleBlock: {
    flex: 1,
  },
  paramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
  },
  ackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 4,
  },
  inlineEmpty: {
    alignItems: 'center',
    paddingVertical: 24,
  },
});
