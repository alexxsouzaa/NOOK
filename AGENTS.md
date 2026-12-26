# AGENTS.md — Regras do Projeto NOOK

> **Identidade:** O projeto se chama **NOOK** (`nook` / `com.nook.app`).
> O nome anterior `AquaMonitor` / `aquamonitor` foi descontinuado em 2026-12-26
> (commit `7ee74ac`, tag `v1.0.47`). Não reintroduzir o nome antigo em código,
> configurações, textos de UI ou documentação.

Este arquivo define regras obrigatórias para qualquer agente que trabalhe no
código deste projeto. As regras a seguir **não são opcionais**.

---

## 1. Regra Obrigatória de Versionamento e Validação

Esta regra é **obrigatória para toda e qualquer alteração realizada no código do projeto**.

Nenhuma alteração deve ser considerada concluída enquanto não passar pelo processo completo:

```text
Alterar código
↓
Validar
↓
Corrigir problemas encontrados
↓
Validar novamente
↓
Criar tag
↓
Commitar
↓
Confirmar estado final do Git
```

### 1.1 Toda alteração deve ser validada

Após qualquer modificação no código, o agente deve executar as validações apropriadas ao projeto.

No mínimo, quando disponíveis:

* TypeScript / typecheck
* ESLint
* testes automatizados
* build
* validações específicas relacionadas à alteração

Para alterações de UI/UX, também validar:

* funcionamento da tela afetada;
* navegação;
* estados de interação;
* responsividade;
* acessibilidade quando aplicável;
* ausência de regressões nos componentes compartilhados.

**Scripts disponíveis no projeto** (`package.json`):

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint . --ext .ts,.tsx
npm run build:android / build:ios   # eas build --profile production
```

> Não há script de testes configurado. Não assumir a existência de um.

### 1.2 Não criar tag nem commitar código com validações falhando

Se uma validação falhar:

```text
Alteração
↓
Validação falhou
↓
Investigar
↓
Corrigir
↓
Validar novamente
```

Continuar até obter um estado válido ou, caso seja impossível concluir,
interromper o processo e informar claramente o problema.

### 1.3 Toda alteração concluída deve gerar uma tag

Depois que a alteração estiver validada, criar uma **tag Git correspondente à alteração**.

A tag deve seguir o padrão de versionamento definido pelo projeto. O projeto
não possui tags até o momento; a base é a versão `v1.0.0` do `app.json` /
`package.json`, alinhada ao versionamento do EAS. A próxima tag seria `v1.0.1`.

Antes de criar uma nova tag:

1. verificar as tags existentes;
2. identificar a versão atual;
3. determinar o próximo identificador;
4. garantir que a tag ainda não exista.

**Nunca sobrescrever uma tag existente.**

### 1.4 Commit obrigatório

Depois da validação e criação da tag, realizar o commit da alteração.

O commit deve:

* representar claramente a alteração realizada;
* ser pequeno e coerente;
* não misturar alterações não relacionadas;
* seguir o padrão de mensagens de commit definido pelo projeto.

Padrão do projeto (conventional commits com escopo, mensagens preferencialmente
em português):

```text
feat(aquario): adicionar busca de espécies na fauna
fix(ui): corrigir interação dos botões no formulário
refactor(dashboard): padronizar componente de seleção
style(list): ajustar espaçamento do formulário
ds(card): ajuste de token de raio
```

### 1.5 Ordem correta das operações

A sequência obrigatória é:

```bash
# 1. Alterar código

# 2. Validar
npm run typecheck
npm run lint

# 3. Corrigir qualquer problema encontrado

# 4. Validar novamente

# 5. Verificar alterações
git status
git diff

# 6. Criar commit
git add .
git commit -m "tipo(escopo): descrição da alteração"

# 7. Criar tag
git tag vX.X.X

# 8. Confirmar estado
git status
git log --oneline -n 3
git tag --list
```

Ajustar os comandos ao package manager e scripts existentes no projeto.
Não assumir que os comandos existem exatamente dessa forma.

### 1.6 Tag e commit devem representar o mesmo estado

A tag deve apontar para o commit que contém a alteração validada.

```
              ┌───────────────┐
              │ Alterar código │
              └───────┬───────┘
                      ↓
              ┌───────────────┐
              │    Validar    │
              └───────┬───────┘
                      ↓
                Falhou?
                /      \
              SIM       NÃO
               ↓         ↓
           Corrigir    Commit
               │         ↓
               └────── Tag
                         ↓
                     Confirmar
```

**Nunca criar uma tag apontando para um estado que não tenha sido validado.**

### 1.7 Não considerar a tarefa concluída sem Git limpo

Ao finalizar uma tarefa, verificar:

```bash
git status
```

O objetivo é que não existam alterações não commitadas relacionadas à tarefa.

Se existirem alterações:

* determinar se fazem parte da tarefa;
* se fizerem, incluir no commit;
* se não fizerem, não apagá-las nem sobrescrevê-las.

> **Nunca descartar alterações do usuário sem autorização.**

### 1.8 Nunca fazer commit de problemas conhecidos

É proibido considerar concluída uma tarefa quando existirem:

* erros de TypeScript;
* erros de build;
* testes quebrados introduzidos pela alteração;
* lint errors introduzidos pela alteração;
* imports quebrados;
* componentes quebrados;
* rotas quebradas;
* comportamento claramente regressivo.

Se houver uma falha preexistente não relacionada à alteração, documentá-la
explicitamente e separar o problema da alteração atual.

### 1.9 Alterações grandes

Para alterações grandes, dividir o trabalho em etapas coerentes:

```text
Refatoração do formulário
    ↓
Etapa 1 → componentes base → validar → commit/tag
    ↓
Etapa 2 → formulário → validar → commit/tag
    ↓
Etapa 3 → integração → validar → commit/tag
```

Evitar acumular dezenas de alterações diferentes em um único commit sem necessidade.

### 1.10 Antes de alterar código existente

Sempre verificar:

```bash
git status
```

Se houver alterações não commitadas que não foram feitas pelo agente:

* não sobrescrever;
* não resetar;
* não descartar;
* não incluir automaticamente no commit;
* identificar quais alterações pertencem à tarefa atual.

> Preservar integralmente o trabalho existente do usuário.

### 1.11 Regra de conclusão

Uma tarefa só pode ser marcada como **CONCLUÍDA** quando:

* [ ] código alterado;
* [ ] validações executadas;
* [ ] problemas encontrados corrigidos;
* [ ] validações finais aprovadas;
* [ ] alterações revisadas com `git diff`;
* [ ] commit criado;
* [ ] tag criada;
* [ ] tag aponta para o commit correto;
* [ ] `git status` verificado;
* [ ] nenhuma alteração da tarefa ficou pendente.

> **Toda alteração no código deve ser validada, commitada e versionada com uma
> tag antes de ser considerada concluída.**

---

## 2. REGRA DE OURO — REUTILIZAÇÃO DE COMPONENTES

**Sempre que for solicitado ao agente criar uma nova seção, tela, formulário,
card, lista, ação ou elemento de interface, a primeira obrigação é verificar os
componentes e padrões já existentes no projeto.**

### 2.1 Regra principal

> **Antes de criar qualquer componente novo, procure e reutilize um componente
> existente que já resolva a mesma necessidade ou uma necessidade semelhante.**

O agente **não deve criar um novo componente apenas porque a nova seção possui
conteúdo ou contexto diferente**.

Quando existir um componente compatível, deve-se utilizá-lo através de:

* props;
* variantes;
* composição;
* configuração;
* slots;
* children;
* extensões mínimas e reutilizáveis.

### 2.2 Ordem obrigatória

Para toda nova implementação de UI:

1. **Pesquisar** os componentes existentes.
2. Identificar componentes visual e funcionalmente semelhantes.
3. Verificar se podem ser reutilizados diretamente.
4. Caso necessário, adaptar através de props, variantes ou composição.
5. **Somente criar um novo componente se realmente não existir uma solução reutilizável adequada.**
6. Se um novo componente for necessário, ele deve ser criado de forma **genérica e reutilizável**, e não específica para uma única tela.

### 2.3 Proibição

Não criar componentes duplicados ou equivalentes com nomes diferentes apenas
para atender uma nova seção.

Exemplo incorreto:

```text
AquariumCard
WeeklyAquariumCard
FaunaCard
EquipmentCard
```

quando todos possuem essencialmente o mesmo padrão visual e estrutural.

Preferir:

```text
ListCard
Card
Section
ListItem
```

com composição e propriedades adequadas.

### 2.4 Regra de evolução

Se uma necessidade nova revelar que um componente existente é limitado,
**evolua o componente existente** em vez de criar uma segunda versão.

A alteração deve preservar os comportamentos atuais dos demais consumidores.

### 2.5 Design System

Toda nova interface deve utilizar os componentes, tokens e padrões existentes
do Design System.

Não criar valores visuais isolados de:

* cores;
* espaçamentos;
* tipografia;
* bordas;
* raios;
* sombras;
* tamanhos;
* estados;
* animações.

Tokens e tema vivem em `src/theme/`. Componentes compartilhados em
`src/components/ui/`.

### 2.6 Critério para criar componente novo

Um novo componente só deve ser criado quando:

* não existe componente equivalente;
* nenhum componente existente pode ser adaptado razoavelmente;
* a nova abstração possui potencial real de reutilização;
* sua criação melhora a arquitetura em vez de aumentar a duplicação.

> **Nunca criar um componente novo apenas para facilitar a implementação imediata de uma única tela.**

### 2.7 Princípio permanente

> **Reuse before create.**
> **Compose before duplicate.**
> **Evolve before replace.**

A consistência do projeto deve ser priorizada sobre a conveniência da implementação pontual.

---

## 3. Estrutura do projeto (referência rápida)

- `src/components/ui/` — componentes primitivos do Design System (reutilizar primeiro).
- `src/components/aquarium/` — componentes de domínio de aquário.
- `src/components/dashboard/` — componentes específicos do dashboard.
- `src/theme/` — tokens (colors, typography, spacing, shadows, radius).
- `src/types/` — tipos de domínio.
- `src/services/` — repositórios e camada de dados (AsyncStorage + TanStack Query).
- `app/` — telas/rotas (Expo Router).

---

## 4. Identidade Visual em Evolução

O projeto ainda está em uma **fase embrionária de desenvolvimento**. Por esse
motivo, a interface atual contém diferentes abordagens visuais e experimentações,
incluindo gradientes, glassmorphism, sombras mais pesadas e outros efeitos e
estilos que ainda não representam necessariamente a identidade visual definitiva
do produto.

Esses elementos devem ser considerados **experimentações e heranças do
desenvolvimento**, e não como regras permanentes do Design System.

À medida que o projeto evoluir, uma **identidade visual sólida, coerente e
própria** será construída gradualmente.

### 4.1 Diretriz para o agente

Não assumir que todos os estilos atualmente presentes no projeto devem ser
preservados apenas porque já existem.

Ao trabalhar em uma tela ou componente:

* Avaliar criticamente os estilos existentes;
* Priorizar consistência com o Design System e a direção visual atual;
* Evitar introduzir novos efeitos visuais desnecessários;
* Não replicar automaticamente gradientes, glassmorphism, sombras pesadas ou
  outros efeitos apenas porque aparecem em componentes existentes;
* Quando houver conflito entre um estilo antigo e um padrão visual mais
  consistente, sinalizar a inconsistência e recomendar a evolução do padrão;
* Favorecer soluções simples, funcionais e visualmente equilibradas;
* Evitar criar novos padrões visuais isolados.

### 4.2 Evolução gradual

A identidade visual **não precisa estar completamente definida neste momento**.

Ela deve ser construída progressivamente através da:

* reutilização de componentes;
* padronização de espaçamentos;
* tipografia consistente;
* hierarquia visual;
* uso coerente de cores;
* componentes com comportamento previsível;
* redução de elementos decorativos;
* consistência entre telas.

> **O projeto está evoluindo. A identidade visual também.**

Portanto, o objetivo não é simplesmente preservar o visual existente, mas
**construir gradualmente uma linguagem visual sólida, coerente e sustentável
para o produto**.