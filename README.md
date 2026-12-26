# NOOK

Aplicativo mobile para monitoramento e gerenciamento de aquários, pensado para aquaristas que desejam acompanhar a qualidade da água e registrar medições de forma simples e organizada.

## Sobre o projeto

O NOOK nasceu da necessidade de centralizar os dados de um aquário em um só lugar: parâmetros da água (temperatura, pH, amônia, nitrito, nitrato, KH, GH, TDS), data e hora de cada medição, histórico de testes e interpretação automática dos resultados. Em vez de anotar em papel ou planilhas dispersas, o usuário registra tudo no aplicativo e visualiza tendências ao longo do tempo.

O aplicativo ajuda a responder perguntas como:

- **A água do meu aquário está dentro dos parâmetros ideais?**
- **Como a qualidade da água evoluiu nas últimas semanas?**
- **Quando devo fazer a próxima troca parcial de água?**
- **Quais parâmetros precisam de atenção urgente?**

## Para quem é

O NOOK é destinado a:

- **Aquaristas iniciantes** que querem aprender a manter parâmetros estáveis
- **Aquaristas experientes** que acompanham múltiplos parâmetros e precisam de histórico confiável
- **Criadores de peixes e plantas** que precisam de precisão nos valores da água
- **Qualquer pessoa que queira organização** nos registros do seu aquário

## Principais funcionalidades

- **Cadastro de aquários**: registre quantos aquários quiser, com nome, tipo e volume
- **Registro de testes**: anote medições de temperatura, pH, amônia, nitrito, nitrato, KH, GH e TDS
- **Histórico de medições**: visualize todos os testes realizados, ordenados por data
- **Tendências**: acompanhe a evolução de cada parâmetro ao longo do tempo com gráficos e interpretação automática
- **Limites ideais**: saiba quando um parâmetro está fora da faixa recomendada
- **Tela de testes**: centralize o cadastro e a visualização de medições

## Identidade visual

O aplicativo segue um design limpo e funcional, com componentes reutilizáveis (Badge, Chip, Card, List, entre outros) e suporte a tema claro e escuro. A navegação é baseada em rotas com Expo Router, e o estado é gerenciado de forma reativa com TanStack Query.

## Tecnologias

O NOOK é construído com:

- **React Native + Expo** — desenvolvimento mobile multiplataforma
- **TypeScript** — tipagem estática para maior confiabilidade
- **Expo Router** — navegação baseada em arquivos
- **TanStack Query** — gerenciamento de estado remoto e cache
- **React Hook Form + Zod** — formulários e validação de dados
- **Lucide React Native** — ícones da interface
- **Firebase** — autenticação, banco de dados e armazenamento em nuvem

## Estrutura de diretórios

```
src/
  app/           # Rotas e telas (Expo Router)
  components/    # Componentes de interface e domínio
  features/      # Lógica de negócio por feature
  services/      # Integrações externas e repositórios
  hooks/         # Hooks customizados
  lib/           # Utilitários gerais
  utils/         # Funções utilitárias
  constants/     # Constantes da aplicação
  types/         # Tipos TypeScript
  schemas/       # Schemas de validação (Zod)
  store/         # Estado global
  theme/         # Design System (cores, tipografia, espaçamento)
  config/        # Configurações da aplicação
```

A arquitetura segue o fluxo:

```
UI → Hooks → Services → Repositories → Firebase
```

## Distribuição

Os builds de produção para Android e iOS são gerados com Expo. Para mais detalhes sobre o processo de release e checklist, consulte [RELEASE.md](RELEASE.md).