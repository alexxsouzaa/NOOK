# Firebase

## Configuração

1. Crie um projeto no Firebase Console
2. Ative Authentication (E-mail/Senha)
3. Crie um banco Firestore
4. Configure as variáveis de ambiente em `.env`

## Variáveis de Ambiente

```
EXPO_PUBLIC_FIREBASE_API_KEY
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN
EXPO_PUBLIC_FIREBASE_PROJECT_ID
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
EXPO_PUBLIC_FIREBASE_APP_ID
```

## Estrutura Firestore

```
users/{userId}
  ├── aquariums/{aquariumId}
  │   ├── measurements/{measurementId}
  │   ├── livestock/{livestockId}
  │   ├── plants/{plantId}
  │   ├── maintenance/{maintenanceId}
  │   ├── feeding/{feedingId}
  │   ├── fertilization/{fertilizationId}
  │   └── photos/{photoId}
  └── routines/{routineId}
```

## Security Rules

As regras garantem que cada usuário acesse apenas seus próprios dados.

## Autenticação

- Cadastro com e-mail e senha
- Login com e-mail e senha
- Recuperação de senha
- Persistência de sessão com AsyncStorage
