# AquaMonitor — Guia de Distribuição (v1.0.0)

Este guia cobre tudo o que é necessário para produzir a primeira versão de
distribuição (Android AAB + iOS) a partir deste código.

## 1. Pré-requisitos

- Node.js 18+
- npm
- Uma conta [Expo](https://expo.dev) e o CLI da EAS:
  ```bash
  npm install -g eas-cli
  eas login
  ```
- (Android) Conta no Google Play Console.
- (iOS) Conta Apple Developer + Apple Store Connect (para o build de produção,
  a assinatura é gerenciada automáticamente pela EAS).

## 2. Variáveis de ambiente

Copie o exemplo e preencha com os valores reais:

```bash
cp .env.example .env
```

> `.env` é ignorado pelo git. Nunca comite chaves.

## 3. Identidade do app (app.json)

Já configurados em `app.json`:

| Item | Valor |
|------|-------|
| Name / Slug | AquaMonitor / aquamonitor |
| Version | 1.0.0 |
| Bundle Android | com.aquamonitor.app |
| Bundle iOS | com.aquamonitor.app |
| Scheme | aquamonitor |
| Splash (claro/escuro) | assets/splash-icon.png |
| Ícones | icon.png, adaptive icon, favicon |

## 4. Versionamento

- `app.json` → `version` (ex.: "1.0.0")
- `package.json` → `version`
- `app.json` → `android.versionCode` e `ios.buildNumber`

Na EAS, o perfil `production` usa `"autoIncrement": true`, então o `versionCode`/`buildNumber`
são incrementados automaticamente a cada build a partir de `app.json`.

Para uma nova versão, incremente `version` e rode os scripts abaixo.

## 5. Gerar builds

```bash
# Android — AAB (Play Store)
npm run build:android

# iOS — arquivo para App Store / TestFlight
npm run build:ios

# APK interno (para teste manual/instalação direta)
npm run preview:android
```

A EAS assina os apps automaticamente. Para produção, confirme os projetos
(`eas init`) para vincular o app ao seu projeto EAS.

## 6. Enviar para as lojas

```bash
npm run submit
```

Antes de publicar, complete nas lojas:

- **Play Console**: nome, descrição, screenshots, política de privacidade, ícones,
  categorização (Educação / Estilo de vida), classificação etária.
- **App Store Connect**: nome, descrição, screenshots, política de privacidade,
  privacidade do app (coleta de dados).

### Política de privacidade

O app usa autenticação e armazenamento locais (AsyncStorage no dispositivo), sem
serviços em nuvem no backend. Ainda assim as lojas exigem um link de política de
privacidade — hospede um texto simples (pode ser um arquivo/Página) e vincule
na listagem.

## 7. Lista de verificação pré-release

- [ ] `npx tsc --noEmit` e `npm run lint` sem erros
- [ ] `.env` configurado
- [ ] Ícone e splash revisados
- [ ] Versão/versionCode/buildNumber em `app.json`
- [ ] Link de política de privacidade definido
- [ ] Screenshots e descrição nas lojas
- [ ] `eas build` de produção OK (Android + iOS)

## 8. Observações

- O app atual usa persistência local (AsyncStorage). Isso é adequado para uma
  primeira versão, mas a migração para Firebase/backend (Auth + Firestore) é o
  plano descrito na arquitetura do projeto (docs/).
- Atualize `app.json` (`extra.eas.projectId`) após rodar `eas init`.