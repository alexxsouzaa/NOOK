import '../global.css';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '../src/hooks/useAuth';
import { SelectedAquariumProvider } from '../src/hooks/useSelectedAquarium';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';
import { PortalHost } from '@rn-primitives/portal';
import { Loading } from '../src/components/ui/Loading';
import { ErrorBoundary } from '../src/components/ErrorBoundary';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      retry: 1,
    },
  },
});

function RootNavigator() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const { colors } = useTheme();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';

    if (!user && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (user && inAuthGroup) {
      router.replace('/(app)');
    } else if (user && inOnboardingGroup) {
      // stays in onboarding
    }
  }, [user, loading, segments, router]);

  if (loading) return <Loading />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        // Hierarquia: entrada lateral consistente nas duas plataformas;
        // o retorno usa a transição inversa automaticamente.
        animation: 'slide_from_right',
        // Fundo opaco no container da tela: evita o flash branco dos
        // primeiros frames durante a transição nativa.
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(onboarding)" />
      <Stack.Screen name="(app)" />
      <Stack.Screen name="notificacoes" />
      <Stack.Screen name="alertas" />
      <Stack.Screen name="configuracoes" />
      <Stack.Screen name="editar-perfil" />
      <Stack.Screen name="criar-aquario" />
      <Stack.Screen name="criar-rotina" />
      <Stack.Screen name="editar-rotina" />
      <Stack.Screen name="parametros" />
      <Stack.Screen name="aquario/[id]/editar" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    GeistMono: require('../assets/fonts/GeistMono-Variable.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <ErrorBoundary>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <ThemeProvider>
                <SelectedAquariumProvider>
                  <RootNavigator />
                </SelectedAquariumProvider>
              </ThemeProvider>
              <PortalHost />
            </AuthProvider>
          </QueryClientProvider>
        </ErrorBoundary>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}
