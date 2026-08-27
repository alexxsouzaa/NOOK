/**
 * Type augmentation for Firebase Auth v12 + React Native.
 *
 * In Firebase v12, `getReactNativePersistence` is only available in the
 * React Native-specific build (`@firebase/auth` conditional export).
 * TypeScript's type resolver picks the top-level `"types"` condition first,
 * which points to the base types that don't include this function.
 * This declaration augments `firebase/auth` so TypeScript knows about it.
 *
 * The `export {}` makes this a MODULE file, so `declare module` acts as an
 * augmentation (merge) rather than an ambient declaration (override).
 */
export {};

declare module 'firebase/auth' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export function getReactNativePersistence(storage: any): any;
}
