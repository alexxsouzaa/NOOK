import { Drops, TestTube, Sparkles, Leaf } from 'reicon-react-native';
import type { IconComponent } from 'reicon-react-native';

export const taskIconMap = {
  water: Drops,
  test: TestTube,
  clean: Sparkles,
  feed: Drops,
  fert: Leaf,
} as const satisfies Record<string, IconComponent>;

export const taskIconColorMap = {
  water: '#3B82F6',
  test: '#10B981',
  clean: '#F59E0B',
  feed: '#0EA5E9',
  fert: '#10B981',
} as const;

export const taskIconBgMap = {
  water: '#EFF6FF',
  test: '#ECFDF5',
  clean: '#FFFBEB',
  feed: '#F0F9FF',
  fert: '#ECFDF5',
} as const;

export type TaskType = keyof typeof taskIconMap;
