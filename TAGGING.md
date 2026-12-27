# Regras de Versionamento e Tags — NOOK

Este documento define como criar, nomear e gerenciar tags no repositório do NOOK. O objetivo é manter um histórico de releases claro, rastreável e útil para o time.

---

## 1. Quando criar uma tag

Crie uma tag **apenas** quando houver algo digno de ser mencionado nas release notes. Não crie tag para cada micro-commit.

| Cenário | Criar tag? | Tipo de versão |
|---------|-----------|----------------|
| Nova funcionalidade visível ao usuário | ✅ Sim | `MINOR` |
| Correção de bug / ajuste visual isolado | ✅ Sim | `PATCH` |
| Ajuste sozinho de CSS/padding/ícone/tamanho | ❌ Não | — (apenas commit) |
| Refatoração interna sem mudança visível | ❌ Não | — (apenas commit) |
| Mudança quebrante (breaking change) | ✅ Sim | `MAJOR` |
| Agrupamento de várias mudanças pequenas de uma mesma feature | ✅ Sim | `PATCH` ou `MINOR` |

> **Regra prática:** se a mudança sozinha não merece ser mencionada nas release notes, não crie tag para ela. Faça apenas o commit.

### Exemplo de "não criar tag"
- Mudar `paddingHorizontal` de `spacing[1]` para `spacing[2]`
- Trocar `ChevronsUpDown` por `ChevronDown` sozinho
- Alterar cor de um ícone

---

## 2. Formato da tag

Sempre use **tags anotadas** (`git tag -a`), nunca tags leves (`git tag` simples).

### Comando padrão
```bash
git tag -a v1.0.89 -m "v1.0.89 - Título curto da alteração" \
  -m "Descrição detalhada..." \
  -m "- item 1" \
  -m "- item 2"
```

### Estrutura da tag

**Título (primeira linha):**
```
vMAJOR.MINOR.PATCH - resumo em português
```

**Corpo (notas):**
- Bullet points com as mudanças
- Arquivos afetados (opcional)
- Comportamento antes/depois (se relevante)

### Exemplo de tag bem-feita
```bash
git tag -a v1.0.86 -m "v1.0.86 - Melhorar seletor de parametros" \
  -m "Trocar icone ChevronsUpDown por ChevronDown" \
  -m "Adicionar opacity no estado pressionado do Chip" \
  -m "Adicionar flex:1 ao label quando ha trailing" \
  -m "Adicionar paddingHorizontal no headerRow" \
  -m "Adicionar marginLeft no paramChevron"
```

---

## 3. Versionamento semântico

O NOOK segue [Semantic Versioning](https://semver.org/):

| Parte | Quando incrementar | Exemplo |
|-------|-------------------|---------|
| `MAJOR` | Mudança quebrante (API, rotas, banco, remoção de feature) | v1.0.0 → v2.0.0 |
| `MINOR` | Nova funcionalidade visível ao usuário | v1.0.0 → v1.1.0 |
| `PATCH` | Correção, ajuste visual, refatoração interna | v1.0.0 → v1.0.1 |

---

## 4. Regras de ouro

1. **Uma tag por release, não por commit.**  
   Se fez 5 commits de ajuste de CSS, faça 5 commits e **uma** tag no final agrupando as mudanças.

2. **Não deletar tags.**  
   Se errou, faça um commit de reversão e crie uma nova tag corrigida. Nunca use `git tag -d` em tags já enviadas ao remoto.

3. **Não pular números.**  
   Se está em v1.0.91, o próximo é v1.0.92 (patch), v1.1.0 (feature) ou v2.0.0 (breaking).

4. **Sempre fazer push da tag:**  
   ```bash
   git push origin main --tags
   ```

5. **Sempre revisar antes de taggar:**  
   ```bash
   npm run typecheck
   npm run lint
   npx expo export --platform android
   ```

---

## 7. Exemplos de boas práticas

### ❌ Evite
```bash
# Tag leve, sem descrição
git tag v1.0.83

# Só mudou um padding
git tag v1.0.84

# Deletou e recriou
git tag -d v1.0.85
git tag v1.0.86
```

### ✅ Faça
```bash
# Commit primeiro
git commit -m "feat(tendencias): melhorar seletor de parametros"

# Tag anotada com título e corpo
git tag -a v1.0.86 -m "v1.0.86 - Melhorar seletor de parametros" \
  -m "Trocar icone ChevronsUpDown por ChevronDown" \
  -m "Adicionar opacity no estado pressionado do Chip" \
  -m "Adicionar flex:1 ao label quando ha trailing"

# Push com tags
git push origin main --tags
```

---

## 8. Checklist antes de criar uma tag

- [ ] O código passou no `npm run typecheck` (0 erros)
- [ ] O código passou no `npm run lint` (0 erros)
- [ ] O export Android foi gerado com sucesso (`npx expo export --platform android`)
- [ ] A mudança merece estar nas release notes
- [ ] A tag segue o formato `vMAJOR.MINOR.PATCH - Título`
- [ ] A tag é anotada (`git tag -a`), não leve
- [ ] O commit está feito e o `git status` está limpo (exceto arquivos pré-existentes como `.commandcode/` e `icon.svg`)

---

*Última atualização: Dezembro 2026*  
*Projeto: NOOK (com.nook.app)*