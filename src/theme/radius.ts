export const radius = {
  '2xs': 4,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  card: 18,
  field: 10,
  full: 9999,
} as const;

export type Radius = keyof typeof radius;
