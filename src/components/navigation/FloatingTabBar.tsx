import React, { ComponentType, useState, useEffect } from 'react';
import { View, Pressable, Text, StyleSheet, Animated, LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../theme/ThemeContext';
import { useBlurTarget } from './blurTarget';
import { Home, Droplet, Chart, CalendarCheck, User } from 'reicon-react-native';

type TabDef = {
  name: string;
  label: string;
  icon: ComponentType<{ size?: number; color?: string; weight?: 'Outline' | 'Filled' }>;
};

const TABS: TabDef[] = [
  { name: 'index', label: 'Início', icon: Home },
  { name: 'aquariums', label: 'Aquários', icon: Droplet },
  { name: 'history', label: 'Histórico', icon: Chart },
  { name: 'rotinas', label: 'Rotinas', icon: CalendarCheck },
  { name: 'profile', label: 'Perfil', icon: User },
];

type Rect = { x: number; width: number };

export interface FloatingTabBarProps {
  state: { index: number; routes: readonly { key: string; name: string }[] };
  navigation: {
    navigate: (name: string) => void;
    emit: (event: { type: 'tabPress'; target?: string; canPreventDefault?: boolean }) => {
      defaultPrevented: boolean;
    };
  };
}

export function FloatingTabBar({ state, navigation }: FloatingTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { target } = useBlurTarget();

  const activeName = state.routes[state.index]?.name;
  const activeTabIndex = TABS.findIndex((t) => t.name === activeName);

  const [progress] = useState(() => new Animated.Value(0));
  const [pop] = useState(() => new Animated.Value(1));
  const [rects, setRects] = useState<(Rect | undefined)[]>([]);

  useEffect(() => {
    if (activeTabIndex < 0) return;
    Animated.timing(progress, {
      toValue: activeTabIndex,
      duration: 260,
      easing: (t) => t * t * (3 - 2 * t), // smoothstep
      useNativeDriver: false,
    }).start();
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 7, tension: 60 }).start();
  }, [activeTabIndex, progress, pop]);

  if (activeTabIndex < 0) return null;

  const activeColor = isDark ? colors.primary : colors.primaryDark;

  const handlePress = (tab: TabDef, routeKey: string, focused: boolean) => {
    const event = navigation.emit({ type: 'tabPress', target: routeKey, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigation.navigate(tab.name);
  };

  const onTabLayout = (index: number) => (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    setRects((prev) => {
      const cur = prev[index];
      if (cur && Math.abs(cur.x - x) < 0.5 && Math.abs(cur.width - width) < 0.5) return prev;
      const next = [...prev];
      next[index] = { x, width };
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
        blurTarget={target ? { current: target } : undefined}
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
          const focused = activeName === tab.name;
          const route = state.routes.find((r) => r.name === tab.name);
          const color = focused ? activeColor : colors.textMuted;
          const Icon = tab.icon;

          return (
            <Pressable
              key={tab.name}
              onPress={() => handlePress(tab, route?.key ?? tab.name, focused)}
              onLayout={onTabLayout(index)}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              style={styles.item}
            >
              <Animated.View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  transform: [
                    {
                      scale: focused
                        ? pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] })
                        : 1,
                    },
                  ],
                }}
              >
                <Icon size={22} color={color} weight={focused ? 'Filled' : 'Outline'} />
                {focused && (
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
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 8,
    paddingHorizontal: 10,
    overflow: 'hidden',
  },
  indicator: {
    position: 'absolute',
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
    paddingHorizontal: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
