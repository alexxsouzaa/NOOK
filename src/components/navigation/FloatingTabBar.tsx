import React, { ComponentType, useState, useEffect } from 'react';
import {
  View,
  Pressable,
  Text,
  StyleSheet,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../theme/ThemeContext';
import { useBlurTarget } from './blurTarget';
import { Home, Droplet, Chart, CalendarCheck, User } from 'reicon-react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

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

  const [pop] = useState(() => new Animated.Value(1));

  useEffect(() => {
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, useNativeDriver: true, friction: 7, tension: 60 }).start();
  }, [activeName, pop]);

  if (activeTabIndex < 0) return null;

  const activeColor = isDark ? colors.primary : colors.primaryDark;

  const handlePress = (tab: TabDef, routeKey: string, focused: boolean) => {
    LayoutAnimation.configureNext(LayoutAnimation.create(240, 'easeInEaseOut', 'opacity'));
    const event = navigation.emit({ type: 'tabPress', target: routeKey, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigation.navigate(tab.name);
  };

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
              style={[
                styles.item,
                focused && {
                  backgroundColor: colors.primarySubtle,
                  paddingHorizontal: 20,
                  paddingVertical: 11,
                },
              ]}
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
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 9999,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
  },
  item: {
    borderRadius: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
  },
});
