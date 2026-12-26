import React from 'react';
import { router } from 'expo-router';
import { Screen } from '~/components/ui/Screen';
import { TopBar } from '~/components/ui/TopBar';
import { RoutineForm } from '~/components/routine/RoutineForm';
import { useCreateRotina } from '~/hooks/useRotinas';

export default function CriarRotinaScreen() {
  const create = useCreateRotina();

  return (
    <Screen padding={false} safeArea={false}>
      <TopBar title="Nova rotina" />
      <RoutineForm
        initial={null}
        submitLabel="Salvar rotina"
        loading={create.isPending}
        onSubmit={(data) => create.mutate(data, { onSuccess: () => router.back() })}
      />
    </Screen>
  );
}
