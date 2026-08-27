import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  Animated as RNAnimated,
  LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../theme/ThemeContext';
import { useBlurTarget } from './blurTarget';
import { Home, Fish, BarChart3, CalendarCheck, User, LucideIcon } from 'lucide-react-native';

type TabDef = { name: string; label: string; icon: LucideIcon };

const TABS: TabDef[] = [
  { name: 'index', label: 'Início', icon: Home },
  { name: 'aquariums', label: 'Aquários', icon: Fish },
  { name: 'history', label: 'Histórico', icon: BarChart3 },
  { name: 'rotinas', label: 'Rotinas', icon: CalendarCheck },
  { name: 'profile', label: 'Perfil', icon: User },
];

export interface FloatingTabBarProps {
  state: { index: number; routes: readonly { key: string; name: string }[] };
  navigation: {
    navigate: (name: string) => void;
    emit: (event: { type: 'tabPress'; target?: string; canPreventDefault?: boolean }) => {
      defaultPrevented: boolean;
    };
  };
}

const BAR_HEIGHT = 64;
const INDICATOR_INSET = 6;
const INDICATOR_GAP = 5;

export function FloatingTabBar({ state, navigation }: FloatingTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { target } = useBlurTarget();
  const [width, setWidth] = useState(0);

  const activeName = state.routes[state.index]?.name;
  const activeTabIndex = TABS.findIndex((t) => t.name === activeName);

  const slide = useMemo(() => new RNAnimated.Value(0), []);

  useEffect(() => {
    if (activeTabIndex < 0) return;
    RNAnimated.spring(slide, {
      toValue: activeTabIndex,
      useNativeDriver: true,
      damping: 22,
      stiffness: 320,
      mass: 0.7,
    }).start();
  }, [activeTabIndex, slide]);

  if (activeTabIndex < 0) return null;

  const tabWidth = width / TABS.length;
  const indicatorWidth = tabWidth - INDICATOR_GAP * 2;
  const activeColor = isDark ? colors.primary : colors.primaryDark;
  const indicatorBg = colors.primarySubtle;

  const translateX = slide.interpolate({
    inputRange: TABS.map((_, i) => i),
    outputRange: TABS.map((_, i) => i * tabWidth),
  });

  const handleLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  const handlePress = (tab: TabDef, routeKey: string, focused: boolean) => {
    const event = navigation.emit({ type: 'tabPress', target: routeKey, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigation.navigate(tab.name);
  };

  return (
    <BlurView
      intensity={70}
      tint={isDark ? 'dark' : 'light'}
      blurMethod={target ? 'dimezisBlurViewSdk31Plus' : 'none'}
      blurTarget={target ? { current: target } : undefined}
      onLayout={handleLayout}
      style={[
        styles.container,
        {
          bottom: insets.bottom + 12,
          borderColor: colors.border,
        },
      ]}
    >
      <RNAnimated.View
        pointerEvents="none"
        style={[
          styles.indicator,
          {
            width: indicatorWidth,
            backgroundColor: indicatorBg,
            transform: [{ translateX }],
          },
        ]}
      />
      {TABS.map((tab) => {
        const focused = activeName === tab.name;
        const route = state.routes.find((r) => r.name === tab.name);
        const color = focused ? activeColor : colors.textMuted;
        const Icon = tab.icon;

        return (
          <Pressable
            key={tab.name}
            onPress={() => handlePress(tab, route?.key ?? tab.name, focused)}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={styles.item}
          >
            <Icon size={22} color={color} />
            <Text style={[styles.label, { color }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: BAR_HEIGHT,
    borderRadius: 9999,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  indicator: {
    position: 'absolute',
    top: INDICATOR_INSET,
    bottom: INDICATOR_INSET,
    left: INDICATOR_GAP,
    borderRadius: 9999,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
  },
});
