import React, { ComponentType, useState, useEffect, useRef } from 'react';
import { View, Pressable, Text, StyleSheet, Animated, LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { useBlurTarget } from './blurTarget';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { motion } from '../../theme';
import { Home, Droplet, Chart, CalendarCheck, User } from 'reicon-react-native';

type TabDef = {
  name: string;
  label: string;
  icon: ComponentType<{ size?: number; color?: string; weight?: 'Outline' | 'Filled' }>;
};

const TABS: TabDef[] = [
  { name: 'index', label: 'Início', icon: Home },
  { name: 'aquariums', label: 'Aquários', icon: Droplet },
  { name: 'history', label: 'Testes', icon: Chart },
  { name: 'rotinas', label: 'Rotinas', icon: CalendarCheck },
  { name: 'profile', label: 'Perfil', icon: User },
];

type Rect = { x: number; width: number };

export interface FloatingTabBarProps {
  state: { index: number; routes: readonly { key: string; name: string }[] };
  navigation?: { navigate: (name: string) => void };
}

export function FloatingTabBar({ state, navigation }: FloatingTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { target } = useBlurTarget();
  const blurTargetRef = useRef<any>(null);
  const reduced = useReducedMotion();

  const activeName = state.routes[state.index]?.name;

  // Mapeia rotas aninhadas/ocultas para a aba "dona" para manter o indicador
  // e o estado visual (ícone/label) consistentes.
  const isInAquariumSubroute = activeName?.startsWith('aquarium/') ?? false;
  const isHistorico = activeName === 'historico';

  const resolvedTabName = isInAquariumSubroute ? 'aquariums' : isHistorico ? 'history' : activeName;

  const activeTabIndex = TABS.findIndex((t) => t.name === resolvedTabName);

  const [progress] = useState(() => new Animated.Value(0));
  const [pop] = useState(() => new Animated.Value(1));
  const [rects, setRects] = useState<(Rect | undefined)[]>([]);
  const itemXs = useRef<Record<number, number>>({});

  useEffect(() => {
    blurTargetRef.current = target;
  }, [target]);

  useEffect(() => {
    if (activeTabIndex < 0) return;
    if (reduced) {
      progress.setValue(activeTabIndex);
      pop.setValue(1);
      return;
    }
    Animated.timing(progress, {
      toValue: activeTabIndex,
      duration: motion.duration.slow,
      easing: motion.easing.inOut,
      // Largura/translateX do indicador não são animáveis pelo native driver.
      useNativeDriver: false,
    }).start();
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 7, tension: 60 }).start();
  }, [activeTabIndex, progress, pop, reduced]);

  if (activeTabIndex < 0) return null;

  const activeColor = isDark ? colors.primary : colors.primaryDark;

  const handlePress = (tab: TabDef, focused: boolean) => {
    if (focused) return;

    // Usa a navegação nativa de tabs quando disponível (mantém o histórico
    // e o estado do navigator consistentes). Fallback para router.replace
    // caso a prop não seja fornecida.
    if (navigation?.navigate) {
      navigation.navigate(tab.name);
      return;
    }
    router.replace(tab.name === 'index' ? '/(app)' : `/(app)/${tab.name}`);
  };

  const onItemLayout = (index: number) => (e: LayoutChangeEvent) => {
    itemXs.current[index] = e.nativeEvent.layout.x;
  };

  const onContentLayout = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    const absX = (itemXs.current[index] ?? 0) + x;
    setRects((prev) => {
      const cur = prev[index];
      if (cur && Math.abs(cur.x - absX) < 0.5 && Math.abs(cur.width - width) < 0.5) return prev;
      const next = [...prev];
      next[index] = { x: absX, width };
      return next;
    });
  };

  const hasRects = rects.length >= TABS.length && rects.every(Boolean);

  const indicatorStyle:
    | Animated.WithAnimatedValue<{
        transform: { translateX: Animated.AnimatedInterpolation<number> }[];
        width: Animated.AnimatedInterpolation<number>;
      }>
    | undefined =
    hasRects && rects[activeTabIndex]
      ? {
          width: progress.interpolate({
            inputRange: rects.map((_, i) => i),
            outputRange: rects.map((r) => (r as Rect).width),
          }),
          transform: [
            {
              translateX: progress.interpolate({
                inputRange: rects.map((_, i) => i),
                outputRange: rects.map((r) => (r as Rect).x),
              }),
            },
          ],
        }
      : undefined;

  return (
    <View style={[styles.wrap, { bottom: insets.bottom + 12 }]} pointerEvents="box-none">
      <BlurView
        intensity={70}
        tint={isDark ? 'dark' : 'light'}
        blurMethod={target ? 'dimezisBlurViewSdk31Plus' : 'none'}
        blurTarget={blurTargetRef}
        style={[
          styles.container,
          {
            borderColor: colors.border,
            backgroundColor: isDark ? 'rgba(16,16,16,0.72)' : 'rgba(255,255,255,0.72)',
          },
        ]}
      >
        {indicatorStyle && (
          <Animated.View
            pointerEvents="none"
            style={[styles.indicator, indicatorStyle, { backgroundColor: colors.primarySubtle }]}
          />
        )}

        {TABS.map((tab, index) => {
          const isExactRoute = activeName === tab.name;
          const isActiveTab = tab.name === resolvedTabName;
          const color = isActiveTab ? activeColor : colors.textSecondary;
          const Icon = tab.icon;

          return (
            <Pressable
              key={tab.name}
              onPress={() => handlePress(tab, isExactRoute)}
              onLayout={onItemLayout(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActiveTab }}
              accessibilityLabel={tab.label}
              style={styles.item}
            >
              <Animated.View
                onLayout={onContentLayout(index)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  paddingHorizontal: 14,
                  transform: [
                    {
                      scale: isActiveTab
                        ? pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] })
                        : 1,
                    },
                  ],
                }}
              >
                <Icon size={22} color={color} weight={isActiveTab ? 'Filled' : 'Outline'} />
                {isActiveTab && (
                  <Text style={[styles.label, { color, fontWeight: '600' }]}>{tab.label}</Text>
                )}
              </Animated.View>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  container: {
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 8,
    overflow: 'hidden',
  },
  indicator: {
    position: 'absolute',
    left: 0,
    top: 6,
    bottom: 6,
    borderRadius: 9999,
  },
  item: {
    height: 40,
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
