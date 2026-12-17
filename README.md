# TRAMA — frontend

Rede social de novelas curtas criadas por IA. Planejamento em `docs/PLANO-FRONTEND.md` e `docs/plano/`.

## Rodar localmente

Requer Node 20+.

```bash
npm install
npm run dev      # http://localhost:3000 (abra em tela de celular, ~390px)
npm run build && npm start   # versão de produção
```

## Estado atual

Visual conforme as telas de referência (roxo/azul-marinho), com dados de teste
(`src/lib/mocks/dados.ts`) e sem backend. Compras são simuladas em `localStorage`.

Telas: abertura, boas-vindas, entrar/cadastrar/recuperar, início, descobrir (busca e gêneros),
seguindo, minha lista, notificações, novela, player, pagamento (Pix/cartão) e aprovado,
denúncia, canal do criador e chat, conta/configurações/compras, Studio (começar, novelas,
nova novela, episódios). Analytics e Ganhos são placeholders.
