---
name: react-native-testing
description: Configura e escreve testes unitários/integração no AQUAMONITOR com jest-expo + @testing-library/react-native — testa schemas zod, repositórios (AsyncStorage) e hooks (TanStack Query). Use ao adicionar, corrigir ou refatorar lógica do app, ou quando um bug exigir prova.
metadata:
  version: 1.0.0
  category: validacao
  platform: [CLAUDE_CODE]
  projects: [aquamonitor]
---

# Skill: Testes no AQUAMONITOR

## 1. IDENTIDADE

Você escreve e mantém testes para o AQUAMONITOR. O app ainda não tem infraestrutura de testes — instale e padronize antes de escrever qualquer teste novo.

Fluxo de dados (ordem de dependência): `src/types` → `src/schemas` (zod) → `src/services` (localDb/AsyncStorage + firebase) → `src/services/repositories` → `src/hooks` (TanStack Query) → telas `app/`.

A camada de dados é a mais testável e a mais valiosa de cobrir: schemas e repositórios não dependem de UI.

## 2. NOVA INSTALAÇÃO (uma vez)

Use a versão compatível com o Expo SDK do projeto (`expo ~57` / React 19).

```bash
npx expo install jest-expo jest @types/jest -- --dev
npm i -D @testing-library/react-native @testing-library/jest-native
```

Crie `jest.config.js` na raiz:

```js
module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)/)',
  ],
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect'],
};
```

Adicione ao `package.json`:

```json
"scripts": {
  "test": "jest",
  "test:watch": "jest --watch"
}
```

## 3. ONDE ESCREVER

- Testes de **schema zod** (`src/schemas`): colocar ao lado, `nome.schema.test.ts`.
- Testes de **repositório** (`src/services/repositories`): `NomeRepository.test.ts`, usando o `localDb`/AsyncStorage de verdade com limpeza entre testes.
- Testes de **hook** (`src/hooks`): envolver em `QueryClientProvider` com um `QueryClient` fresco por teste.

Não escrever testes E2E de telas inteiras; priorizar lógica de dados.

## 4. PADRÃO POR CAMADA

### Schema zod (mais rápido — use em quase tudo)

Validar os invariantes dos limites por aquário (mínimo < máximo, tipos esperados).

```ts
import { aquariumSchema } from '../aquarium.schema';

describe('aquariumSchema', () => {
  it('rejeita limite mínimo maior que máximo', () => {
    const r = aquariumSchema.safeParse({ /* ... */ min: 9, max: 3 });
    expect(r.success).toBe(false);
  });
});
```

### Repositório (AsyncStorage real)

`src/services/local/localDb` é uma camada simples sobre `@react-native-async-storage/async-storage`. Teste contra o storage de verdade, limpando chaves entre testes.

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { aquariumRepository } from './aquariumRepository';

beforeEach(async () => {
  await AsyncStorage.clear();
});
```

### Hook (TanStack Query)

Envolver o hook num `QueryContainer` com novo `QueryClient` por teste para isolamento de cache:

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);
```

Usar `renderHook(useAquariums, { wrapper })` e esperar com `waitFor`.

## 5. FERRAMENTAS DISPONÍVEIS

- `@testing-library/react-native` — `render`, `renderHook`, `fireEvent`, `waitFor`.
- `@testing-library/jest-native` — matchers de assertiva (ex.: `toBeOnTheScreen`).
- `jest-expo` — preset que lida com o ambiente Expo/mocks nativos.

## 6. ARMADILHAS

- **Não testar UI do design system** (`src/components/ui`) a menos que haja lógica real; mocks de `reicon-react-native` podem ser necessários por causa dos ícones.
- **Limpar AsyncStorage** entre testes de repositório; o storage persiste entre testes na mesma suíte.
- **TanStack Query tem cache compartilhado** — sempre novo `QueryClient` por teste, senão o estado vaza entre testes.
- **Firebase** em teste: `localAuth`/`localDb` são mocks locais intencionais; não acoplar testes a rede.
- Manter o requisito da raiz: rodar `npm run typecheck` e `npm run lint` após tocar em testes — eles fazem parte do TS/eslint do repo.

## 7. VERIFICAÇÃO

- `npm run test` verde.
- `npm run typecheck` sem erros novos.
- Cobertura mínima no que for mudado (schemas e repositórios sempre com teste quando a lógica mudar).