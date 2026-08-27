# AquaMonitor

Aplicativo mobile para monitoramento e gerenciamento de aquários.

## Tecnologias

- React Native + Expo
- TypeScript
- Expo Router
- Firebase (Auth, Firestore, Storage)
- TanStack Query
- React Hook Form + Zod
- Lucide React Native

## Configuração

1. Instale as dependências:

```bash
npm install
```

2. Copie `.env.example` para `.env` e configure suas credenciais Firebase:

```bash
cp .env.example .env
```

3. Inicie o desenvolvimento:

```bash
npx expo start
```

## Estrutura do Projeto

```
src/
  app/           # Rotas Expo Router
  components/    # Componentes UI e de domínio
  features/      # Lógica de features
  services/      # Repositories e Firebase
  hooks/         # Custom hooks
  lib/           # Utilitários gerais
  utils/         # Funções utilitárias
  constants/     # Constantes
  types/         # Tipos TypeScript
  schemas/       # Schemas de validação Zod
  store/         # Estado global
  theme/         # Design System
  config/        # Configurações
```

## Arquitetura

```
UI → Hooks → Services → Repositories → Firebase
```

## Distribuição

Para gerar os builds de produção (Android/iOS), publisher e checklist de release,
consulte [RELEASE.md](RELEASE.md).

## Como Adicionar uma Nova Feature

1. Criar tipos em `src/types/`
2. Criar schema de validação em `src/schemas/`
3. Criar repository em `src/services/repositories/`
4. Criar hooks React Query em `src/hooks/`
5. Criar componentes em `src/components/`
6. Criar rotas em `app/`
