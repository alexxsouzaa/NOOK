/**
 * Type augmentation for lucide-react-native.
 *
 * The `color` prop is defined on `SvgProps` (which `LucideProps` extends),
 * but TypeScript 6 may fail to resolve it through the inheritance chain.
 * This declaration explicitly adds `color` to `LucideProps` via declaration merging.
 *
 * The `export {}` makes this a MODULE file, so `declare module` acts as an
 * augmentation (merge) rather than an ambient declaration (override).
 */
export {};

declare module 'lucide-react-native' {
  import type { ColorValue } from 'react-native';

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface LucideProps {
    color?: ColorValue;
  }
}
