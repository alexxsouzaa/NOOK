---
name: react-hook-form-zod
description: Formulários do AQUAMONITOR com react-hook-form + zod, renderizados com os componentes do design system (Input, Select, TextArea, Chip, SegmentedControl, Toggle). Use ao criar ou editar telas de criação/edição de aquário, parâmetros, rotina, perfil ou qualquer formulário do app.
metadata:
  version: 1.0.0
  category: formularios
  platform: [CLAUDE_CODE]
  projects: [aquamonitor]
---

# Skill: Formulários com react-hook-form + zod

## 1. IDENTIDADE

Você implementa formulários no AQUAMONITOR usando `react-hook-form` + `@hookform/resolvers/zod`. Selo DSA: cada campo usa os componentes do design system (`src/components/ui`), mantendo os estilos tokens do tema.

Cadeia: schema zod define o contrato → `useForm` com resolver zod → campos controlados pelos componentes UI → `onSubmit` chama a mutation (camada de dados, ver skill `tanstack-query-data-layer`).

## 2. COMPONENTES UI DISPONÍVEIS (src/components/ui)

- `Input` — campo de texto; `label`, `hint`, `error` (erro via react-hook-form).
- `TextArea` — campo multilinha (observações, descrição).
- `Select` — dropdown/single choice.
- `Chip` — seleção em chips (ex.: tipo de aquário, espécie, frequência).
- `SegmentedControl` — segmentos para escolha discreta curta.
- `Toggle` — booleano.
- `Button` — submit; usa estado `disabled`/`loading`.

Não criar inputs customizados novos quando um componente UI já cobre o caso; estender apenas se o token/estilo existente não servir.

## 3. PADRÃO BASE

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { aquariumSchema, AquariumForm } from '~/schemas/aquarium.schema';

export function AquariumFormScreen() {
  const { control, handleSubmit, formState: { errors } } =
    useForm<AquariumForm>({
      resolver: zodResolver(aquariumSchema),
      defaultValues,
    });

  const onSubmit = (data: AquariumForm) => createAquarium.mutate(data);

  return (
    <Screen>
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Nome"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
          />
        )}
      />
      <Button
        title="Salvar"
        onPress={handleSubmit(onSubmit)}
        loading={createAquarium.isPending}
        disabled={createAquarium.isPending}
      />
    </Screen>
  );
}
```

## 4. ONDE FICA O SCHEMA

Schemas vivem em `src/schemas/` (zod) e definem os `type`s de formulário. Regras:

- Tipo do formulário derivado do zod: `z.infer<typeof schema>`.
- Limites numéricos do aquário: o mesmo schema que valida `getEffectiveLimits` valida o form (mín < máx, faixas numéricas).
- `@hookform/resolvers` devolve as mensagens de erro do zod para `errors` automaticamente.

## 5. NÚMEROS / LIMITES

Para campos numéricos (parâmetros, volume):

- Usar campo numérico (+ `keyboardType`/`inputMode="numeric"` quando o Input suportar).
- Não confiar só no teclado: o schema deve validar fora da UI.
- Ao preencher `defaultValues` de edição, hidratar do hook de leitura (ex.: `useAquariums` / `useParameterLimits`).

## 6. LIFT DE ESTADO E VALORES PADRÃO

- Edição: preencher `defaultValues` com estado carregado; usar `reset` quando dados chegam assíncronos.
- Seleção de aquário/espécie: vir de hooks de dados (ex.: `useAquariums`), nunca de lista hardcoded se o repositório já entrega.

## 7. ARMADILHAS

- **Não acoplar erro do zod ao estilo DSA errado**: use `errors.<campo>.message`, não renderize erros por fora do componente de campo.
- **Select/Controller**: componente Select precisa montar o valor via `Controller`; cuidado para não duplicar valor/onChange.
- **Toggles**: `Controller` com `value`/`onValueChange`, não tratar como campo de texto.
- **Botão de submit fica `disabled`** durante `isPending` da mutation para evitar dupla submissão.
- Manter pt-BR nas mensagens de erro do schema (app é pt-BR).

## 7b. VERIFICAÇÃO

- `npm run typecheck` e `npm run lint` sem erros.
- Form valida antes de submeter (nenhum dado inválido chega à mutation).
- Erros aparecem dentro dos componentes de campo, no padrão do design system.