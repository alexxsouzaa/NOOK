import React from 'react';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '../../src/components/navigation/FloatingTabBar';
import type { FloatingTabBarProps } from '../../src/components/navigation/FloatingTabBar';
import { BlurTargetProvider } from '../../src/components/navigation/blurTarget';

export default function AppLayout() {
  return (
    <BlurTargetProvider>
      <Tabs
        screenOptions={{ headerShown: false }}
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
      </Tabs>
    </BlurTargetProvider>
  );
}
