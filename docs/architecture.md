# Arquitetura

## Visão Geral

AquaMonitor segue uma arquitetura em camadas que separa responsabilidades de forma clara.

## Camadas

### UI (Componentes)
- Componentes visuais puros
- Não contêm lógica de negócio
- Utilizam tokens do Design System

### Hooks
- Orquestram lógica de UI e dados
- Utilizam React Query para gerenciamento de estado
- Conectam UI com Services

### Services
- Contêm regras de negócio
- Orquestram chamadas a repositories
- Validam dados antes de persistir

### Repositories
- Abstraem acesso ao Firestore
- Realizam operações CRUD
- Não contêm regras de negócio

### Firebase
- Configuração e inicialização
- Autenticação
- Firestore
- Storage

## Fluxo de Dados

```
Componente → Hook → Service → Repository → Firestore
                ↓
          React Query Cache
```

## Convenções

- Componentes devem ser pequenos e reutilizáveis
- Um hook por feature
- Um repository por entidade
- Funções puras quando possível
- Tipagem explícita em todos os pontos
