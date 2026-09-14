import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { EmptyState } from '~/components/ui/EmptyState';
import { useAquarium } from '~/hooks/useAquariums';

export default function WeeklySummaryScreen(): React.ReactNode {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: aquarium } = useAquarium(id || '');

  return (
    <Screen>
      <TopBar title="Resumo semanal" subtitle={aquarium?.name} />
      <EmptyState
        title="Em breve"
        message="A análise semanal detalhada está em desenvolvimento. Continue registrando medições para acompanhar a evolução do aquário."
      />
    </Screen>
  );
}
