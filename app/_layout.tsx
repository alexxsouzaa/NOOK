import '../global.css';
import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from '~/hooks/useAuth';
import { SelectedAquariumProvider } from '~/hooks/useSelectedAquarium';
import { ThemeProvider, useTheme } from '~/theme/ThemeContext';
import { PortalHost } from '@rn-primitives/portal';
import { Loading } from '~/components/ui/Loading';
import { ErrorBoundary } from '~/components/ErrorBoundary';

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

    if (!user && !inAuthGroup && !inOnboardingGroup) {
      router.replace('/(onboarding)/welcome');
    } else if (user && (inAuthGroup || inOnboardingGroup)) {
      router.replace('/(app)');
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
      <Stack.Screen name="(settings)" />
      <Stack.Screen name="create-aquarium" />
      <Stack.Screen name="create-routine" />
      <Stack.Screen name="edit-routine" />
      <Stack.Screen name="routine" />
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
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ThemeProvider>
              <SelectedAquariumProvider>
                <RootNavigator />
              </SelectedAquariumProvider>
              <PortalHost />
            </ThemeProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
