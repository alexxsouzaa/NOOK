# Desenvolvimento

## Pré-requisitos

- Node.js 18+
- npm
- Expo CLI
- iOS Simulator ou Android Emulator

## Iniciar

```bash
npm install
npx expo start
```

## Comandos

```bash
# Desenvolvimento
npx expo start

# Build
npx expo build

# Lint
npm run lint

# Typecheck
npm run typecheck
```

## Convenções

### Nomenclatura
- Components: PascalCase
- Hooks: camelCase com prefixo `use`
- Utils: camelCase
- Types: PascalCase
- Constants: UPPER_SNAKE_CASE

### Estrutura de Componentes
```tsx
import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface MeuComponenteProps {
  titulo: string;
}

export function MeuComponente({ titulo }: MeuComponenteProps) {
  const { colors } = useTheme();
  return <View />;
}
```

### Hooks React Query
```tsx
export function useMinhaFeature() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['minha-feature', user?.uid],
    queryFn: () => minhaRepository.getDados(user!.uid),
    enabled: !!user,
  });
}
```

### Forms
```tsx
const { control, handleSubmit } = useForm<FormData>({
  resolver: zodResolver(schema),
});
```

## Boas Práticas

- Usar tokens do Design System
- Não usar cores hardcoded
- Separar UI de lógica de negócio
- Utilizar TypeScript strict
- Componentes pequenos e reutilizáveis
- Um responsabilidade por função
