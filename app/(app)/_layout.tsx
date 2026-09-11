import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '../../src/components/navigation/FloatingTabBar';
import type { FloatingTabBarProps } from '../../src/components/navigation/FloatingTabBar';
import { BlurTargetProvider } from '../../src/components/navigation/blurTarget';
import { useTheme } from '../../src/theme/ThemeContext';

export default function AppLayout() {
  const { colors } = useTheme();
  return (
    <BlurTargetProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          // Mudanças de contexto entre abas: fade discreto (não-lateral),
          // também aplicado a rotas filhas ocultas (detalhe do aquário).
          animation: 'fade',
          // Fundo opaco da cena: evita flash branco durante o cross-fade.
          sceneStyle: { backgroundColor: colors.background },
        }}
        tabBar={(props) => <FloatingTabBar {...(props as unknown as FloatingTabBarProps)} />}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="aquariums" />
        <Tabs.Screen name="history" />
        <Tabs.Screen name="rotinas" />
        <Tabs.Screen name="profile" />
        <Tabs.Screen name="aquarium/[id]/index" options={{ href: null }} />
        <Tabs.Screen name="aquarium/[id]/measurements" options={{ href: null }} />
        <Tabs.Screen name="aquarium/[id]/measurement/[measurementId]" options={{ href: null }} />
        <Tabs.Screen name="aquarium/[id]/maintenance" options={{ href: null }} />
        <Tabs.Screen name="aquarium/[id]/maintenance/new" options={{ href: null }} />
        <Tabs.Screen name="historico" options={{ href: null }} />
      </Tabs>
    </BlurTargetProvider>
  );
}
