# TRAMA — app Android (React Native / Expo)

Versão nativa só para Android, com o mesmo visual do site (`../src`). Dados de teste em `src/lib/dados.ts`, compras simuladas em AsyncStorage.

```bash
cd mobile
npm install
npx expo start          # escaneie o QR code com o app Expo Go no Android
npm run typecheck
```

Telas (baseadas nas imagens de referência):
- Espectador: abertura, entrar, criar conta, recuperar senha, início, descobrir, seguindo, perfil, notificações, chat do criador, configurações, termos, novela (modal de desbloqueio), player, pagamento, aprovado, denúncia.
- Criador (Studio): entrar, "Comece a criar" (3 etapas), painel, novelas, detalhe da novela com episódios, nova novela, analytics, ganhos.
- Administração: entrar (e-mail, senha e código), painel, denúncias, aprovação de criadores, usuários, financeiro.

Sem back-end: login/cadastro são simulados (`src/lib/sessao.ts`), dados em `src/lib/dados.ts` e `src/lib/mocksAdmin.ts`.
Pontos de ligação com o back-end: `sessao.ts`, `compras.ts` e os dados de teste.
