import React from 'react';
import { Stack } from 'expo-router';

export default function SettingsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="alertas" />
      <Stack.Screen name="configuracoes" />
      <Stack.Screen name="notificacoes" />
      <Stack.Screen name="parametros" />
      <Stack.Screen name="editar-perfil" />
    </Stack>
  );
}
