---
name: firebase-integration
description: Integração real de backend no AQUAMONITOR com Firebase — Auth (persistência AsyncStorage), Firestore e Storage já configurados em src/config/firebase.ts; migração gradual do mock local (src/services/local) sem quebrar a arquitetura de repositórios/hooks. Use ao habilitar auth real, defender regras, sincronizar dados na nuvem ou adicionar recursos Firebase.
metadata:
  version: 1.0.0
  category: backend
  platform: [CLAUDE_CODE]
  projects: [aquamonitor]
---

# Skill: Integração Firebase

## 1. IDENTIDADE

Você trata da integração com Firebase no AQUAMONITOR. A base já existe em `src/config/firebase.ts` (`initializeApp`, `initializeAuth` com `getReactNativePersistence(AsyncStorage)`, `getFirestore`, `getStorage`).

Hoje o app roda com mock **local** (`src/services/local/localAuth`, `src/services/local/localDb`) — o Firebase está inicializado porém não é a fonte de verdade ativa. Sua missão é preservar a arquitetura (`types → schemas → repositories → hooks → telas`) enquanto integra dados/auth de verdade, SEM tela morta ou valor hardcoded.

## 2. ESTADO ATUAL

- `src/config/firebase.ts` — app inicializado; Auth com persistência em AsyncStorage; Firestore e Storage prontos.
- `src/services/local` — `localAuth` (auth mock) e `localDb` (AsyncStorage) = camada ativa hoje.
- `src/services/repositories/*` — acesso a dados consumido pelos hooks.
- `src/hooks` — `useAuth`, `useAquariums`, etc.

Padrão desejado: os **repositórios** são o único ponto que decide local vs Firebase. As telas e hooks NÃO sabem se o dado vem de AsyncStorage ou Firestore.

## 3. AUTH REAL

- `localAuth` será substituído pelo Auth do Firebase; os hooks (`useAuth`) e telas de (auth) devem continuar com a mesma interface.
- Login/signup: `signInWithEmailAndPassword` / `createUserWithEmailAndPassword`, `onAuthStateChanged` para estado.
- Persistência com `getReactNativePersistence(AsyncStorage)` já configura o refresh de token no App.
- Nunca armazenar senha/token no AsyncStorage manualmente no código do app — o Firebase Auth gerencia.
- Regra de segurança: `Firestore.rules` deve exigir `request.auth != null` para dados do usuário e restringir acesso ao próprio `uid` (`uid == request.auth.uid`).

## 4. FIRESTORE / SYNC

Quando ativar sync:

- O coleção padrão por documento: `users/{uid}/...` — cada dado filho do dono.
- Migrar dados do `localDb` (AsyncStorage) para o Firestore do usuário autenticado uma única vez (one-time migration), mantendo fallback local para offline.
- Concentrar o sync num provedor/contexto único (ver skill `tanstack-query-data-layer`), não espalhar chamadas de rede por telas.
- Fonte da verdade passa a ser o Firestore; hooks continuam a mesma API via repositórios.

## 5. STORAGE

`getStorage` está pronto. usar para imagens (avatar, fotos/fab de aquário). Upload com regras de segurança que limitem escrita ao dono. Referência salva como `gs://` path no Firestore, não base64 no doc.

## 6. NOTIFICAÇÕES PUSH

Se integrar push, usar `expo-notifications` (SDK gerido) ou `@react-native-firebase/messaging` (perfil bare) — não misturar. Regra de ouro: lidar foreground, background e quit; pedir permissão após interação do usuário (não no boot).

## 7. ARMADILHAS

- **Firebase v9 modular**: importar funções, não usar namespace antigo.
- **Não acoplar telas a Firebase**: telas consomem hooks; só repositório/provider conhece Firebase. Senão a migração local→cloud quebra tudo de uma vez.
- **Regras Firestore** são a fronteira real de segurança; validar sempre com `request.auth.uid`.
- **Não commitar credenciais/API keys legíveis de segurança mis-configuradas** — config do Firebase é pública, mas as regras/segredos de serviço não.
- O app estreia em pt-BR; mensagens de erro de auth devem ser amigáveis/pt-BR.
- Rodar `npm run typecheck` e `npm run lint` após mudanças.

## 8. VERIFICAÇÃO

- Auth: fluxo de login/registro/signout flui e persiste (app reinicia mantendo sessão).
- Firestore: dado gravado aparece para o próprio uid e é negado para outro.
- Hooks retornam dado real (não mock) após sync.
- Nenhuma tela exibe valor hardcoded; nenhum botão morto ligado a backend sem implementação — sinalizar como pendente se ainda não foi migrado.