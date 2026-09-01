---
name: tanstack-query-data-layer
description: Padrão de camada de dados do AQUAMONITOR com TanStack Query — queries/mutations, invalidação e optimistic updates sobre repositories + AsyncStorage. Use ao criar ou editar hooks de dados, telas que leem/escrevem aquários, medições, limites, rotinas, atividades ou configurações.
metadata:
  version: 1.0.0
  category: dados
  platform: [CLAUDE_CODE]
  projects: [aquamonitor]
---

# Skill: Camada de Dados (TanStack Query)

## 1. IDENTIDADE

Você implementa a camada de dados do AQUAMONITOR. Ela é construída sobre TanStack Query (`@tanstack/react-query`) e repositórios em `src/services/repositories`, que por sua vez usam `src/services/local/localDb` (AsyncStorage) e `src/services/firebase`.

Cadeia obrigatória (não pular camadas):

`src/types` → `src/schemas` (zod) → `src/services/repositories/*` → `src/hooks/use*.ts` → telas `app/`.

Hooks NUNCA chamam AsyncStorage/Firebase direto — sempre via repositório.

## 2. REPOSITÓRIOS EXISTENTES

`src/services/repositories/`:

- `aquariumRepository.ts` — aquários
- `measurementRepository.ts` — medições de parâmetros
- `parameterLimitsRepository.ts` — limites por aquário
- `rotinaRepository.ts` — rotinas
- `atividadeRepository.ts` — atividades (feeding, fertilization, maintenance…)
- `settingsRepository.ts` — configurações

`src/services/local/localDb.ts` expõe as operações de baixo nível sobre AsyncStorage.

## 3. HOOKS EXISTENTES

`src/hooks/` (não duplicar — estender se faltar algo):

- `useAquariums`, `useSelectedAquarium` (+ `useAuth`)
- `useMeasurements`, `useParameterLimits`
- `useRotinas`, `useAtividades`
- `useSettings`, `useRealAlerts`, `useTopBarScroll`

Regra: antes de criar um hook novo, procurar um repositório/hook que já entregue o dado. Hooks são a API pública das telas.

## 4. PADRÃO DE HOOK

Leitura (query única por domínio de chave):

```ts
export function useAquariums() {
  return useQuery({
    queryKey: ['aquariums'],
    queryFn: () => aquariumRepository.list(),
  });
}
```

Escrita (mutation + invalidação):

```ts
export function useCreateAquarium() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data) => aquariumRepository.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['aquariums'] });
    },
  });
}
```

## 5. KEY FACTORY

Padronizar as chaves com um pequeno factory para evitar typos entre hooks:

```ts
// ex.: dentro do firebase/local provider ou num arquivo de queryKeys
export const aquariumKeys = {
  all: ['aquariums'] as const,
  detail: (id: string) => ['aquariums', id] as const,
  measurements: (id: string) => ['aquariums', id, 'measurements'] as const,
};
```

Sempre invalidar pela menor chave que derrube a árvore certa. Ao inverter (`aquariumKeys.all`) você recarrega tudo — use quando a mudança afeta listagens.

## 6. LIMITES POR AQUÁRIO

`parameterLimitsRepository` + `useParameterLimits` implementam os limites efetivos: `defaultParameterLimits` mesclado com overrides por aquário via `getEffectiveLimits`. Quando uma tela mostra valores ideal/atenção/crítico, ela deve usar os limites efetivos (per-aquário), NÃO um padrão global fixo.

## 7. ERROS E ESTADOS LOCAIS

- O design system fornece `Loading`, `ErrorState`, `EmptyState` em `src/components/ui` — as telas tratam `isPending`, `isError`, `data.length === 0` com esses componentes.
- Manter `retry` e `staleTime` sensatos; não desabilitar `gcTime` sem motivo.
- `localDb` é local/persistente — para escrita otimista, balancear com a chamada de reposição para o AsyncStorage ser a fonte da verdade.

## 8. FUNDO (backend) vs LOCAL

- **`src/services/local`** (localAuth, localDb) = fonte de verdade local persistente; é a camada ativa por padrão.
- **`src/services/firebase`** = backend real (Firestore/Auth/Storage) já configurado em `src/config/firebase.ts`.
- Não espalhar lógica de sync pelas muitas telas; quando o sync for adicionado de verdade, concentrar num provedor/contexto único. Por enquanto, respeitar a arquitetura local existente (o usuário prefere tela com dado real de repositório a mock desconectado).

## 9. VERIFICAÇÃO

- A tela lê por hook (`use*`) e escreve por mutation — sem chamada direta a repositório dentro de componente.
- `npm run typecheck` e `npm run lint` sem erros.
- Nenhum valor hardcoded quando um repositório/hook já entrega o dado real.