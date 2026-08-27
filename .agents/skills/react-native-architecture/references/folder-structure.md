# Folder Structure Reference

## Directory Tree (feature-first)

```
src/
├── app/                    # App entry, navigation (Expo Router: app/ dir or React Navigation root)
│   ├── index.tsx
│   └── navigation/
├── features/
│   ├── auth/
│   │   ├── screens/        # Screen components (UI only, no logic)
│   │   ├── components/     # Feature-specific components
│   │   ├── hooks/          # Feature-specific hooks
│   │   ├── services/       # API calls, business logic
│   │   ├── constants.ts
│   │   ├── types.ts
│   │   └── index.ts        # Public barrel export
│   ├── home/
│   └── settings/
├── components/             # Atomic, reusable UI components
├── hooks/                  # Shared/reusable hooks
├── services/               # Shared services (api client, storage, etc.)
├── utils/                  # Shared helpers
├── constants/              # Global constants, theme, colors
├── types/                  # Global types
└── assets/
```

Max 3 levels of nesting inside a feature.

## Path Alias Configuration

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@features/*": ["src/features/*"],
      "@components/*": ["src/components/*"],
      "@hooks/*": ["src/hooks/*"],
      "@services/*": ["src/services/*"],
      "@utils/*": ["src/utils/*"],
      "@constants/*": ["src/constants/*"],
      "@types/*": ["src/types/*"]
    }
  }
}
```

If using Expo: update `babel.config.js` / `metro.config.js` or use `tsconfig` `extends` with the Expo preset so aliases resolve at runtime.

## Service Layer Patterns

- Each feature owns its services; shared concerns (auth tokens, HTTP client) live in `src/services/`.
- Services expose functions, not classes, unless DI is needed: `authService.login(email, password)`.
- Screens and components never call services directly — always go through hooks:
  `useAuth()` wraps `authService` calls and manages state.

## Rules

- Feature folders must not import from each other directly. Extract shared code to `src/services`, `src/hooks`, or `src/components`.
- Feature-specific components stay in the feature; reusable components go to `src/components`.
- No business logic in screen components — move to hooks/services.
