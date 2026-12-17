# TRAMA — app Android (React Native / Expo)

Versão nativa só para Android, com o mesmo visual do site (`../src`). Dados de teste em `src/lib/dados.ts`, compras simuladas em AsyncStorage.

```bash
cd mobile
npm install
npx expo start          # escaneie o QR code com o app Expo Go no Android
npm run typecheck
```

Telas: abertura, início, descobrir (busca e gêneros), seguindo, perfil, novela (com modal de desbloqueio), player, pagamento, aprovado, denúncia.
Faltam: notificações, chat do criador, Studio, configurações, login/cadastro.
