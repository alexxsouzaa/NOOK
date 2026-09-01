---
name: eas-build-release
description: Build e release do AQUAMONITOR via EAS — build android/ios (perfis production/preview), versionamento em app.json, submissão à loja e checklist pré-release. Use ao preparar build, versionar, enviar para loja ou debug de falha de build.
metadata:
  version: 1.0.0
  category: release
  platform: [CLAUDE_CODE]
  projects: [aquamonitor]
---

# Skill: Build e Release via EAS

## 1. IDENTIDADE

Você lida com o ciclo de build/release do AQUAMONITOR usando `eas-cli` e Expo Application Services. O projeto já está configurado (`eas.json` pronto).

Scripts no `package.json`:

- `build:android` → `eas build --platform android --profile production`
- `build:ios` → `eas build --platform ios --profile production`
- `preview:android` → `eas build --platform android --profile preview`
- `submit` → `eas submit --platform all --profile production`

## 2. LOGIN / STATE

- Antes de buildar, garantir sessão EAS: `eas whoami`. Se não logado, `eas login` (o usuário fornece credenciais; nunca chutar).
- Confirmação de projeto: `eas project:init` já feito? Se `eas.json` existe, ok.

## 3. PERFIS

`eas.json` define:

- `preview` — build android razoável para teste (assinado com dev/production, sem release para loja).
- `production` — build de release aprovado para submissão (`--profile production`).
- `development` — se existir, build com dev client para desenvolvimento; ignorar para release.

Cada perfil define `distribution`, `channel`, `android.buildType`, `ios.enterpriseProvisioning`, etc. Respeitar o que já está em `eas.json`; só editar com pedido explícito.

## 4. VERSIONAMENTO

Versão central em `app.json` (ou `app.config.ts`):

- `version` (iOS/Android semântico) — ex.: 1.0.0.
- `ios.buildNumber` e `android.versionCode` — incrementar a cada submissão à loja.

Regras:

- **Android**: `android.versionCode` é inteiro e DEVE aumentar monotonicamente a cada release.
- **iOS**: `ios.buildNumber` também aumenta por build.
- Subir `version` quando houver mudança de feature (minor) ou correção (patch).

Antes de `eas build`, conferir que o versionCode/buildNumber atual é maior que o último enviado, senão a loja rejeita.

## 5. CHECKLIST PRÉ-RELEASE

Antes de disparar build production:

1. `npm run typecheck` limpo.
2. `npm run lint` limpo.
3. `app.json` versionado corretamente (versionCode/buildNumber incrementado).
4. Configurar perfil correto no comando (production p/ loja, preview p/ teste).
5. Verificar `app.json`/`eas.json` para ícones, splash, identificadores de pacote (package/bundleIdentifier) consistentes.

Debug de falha de build: ler logs do próprio `eas build`; erros comuns:

- Falta de ícone/splash válido.
- `versionCode`/`buildNumber` menor/igual ao da loja.
- Config de assinatura ausente no perfil (credenciais EAS).

## 6. SUBMIT

`npm run submit` (ou `eas submit`) envia o build aprovado às lojas. Requer build production pré-existente e credenciais das contas de loja configuradas no EAS. Não rodar submit sem o build e o versionamento corretos.

## 7. NOTAS DE PREVIEW LOCAL

- Para APK/AAB local sem nuvem, existe o fluxo de build nativo local (ver skills `expo-android-build` / `expo-build-and-release` se necessário). O padrão deste repo é EAS na nuvem.
- EAS usa servidor remoto; builds podem demorar. Não concluir "build feita" sem ver o status real do `eas build:list` / log.

## 8. VERIFICAÇÃO

- Após disparar: `eas build:list` mostra o build com status de sucesso real (não assumir).
- `eas submit:list` confirma submissão.
- `eas.json` intocado a menos que pedido.