# TRAMA — frontend

Rede social de novelas curtas criadas por IA. Planejamento completo em [`docs/PLANO-FRONTEND.md`](docs/PLANO-FRONTEND.md)
(102 telas especificadas em `docs/plano/`, estudos de mercado e legais em `docs/estudo/`, modelos de tela em `docs/referencias/`).

## Rodar localmente

Requer Node 22+.

```bash
npm install
cp .env.example .env.local   # opcional: os padrões já funcionam
npm run dev                  # http://localhost:3000 (abra em tela de celular, ~390px)
```

| Comando | O que faz |
|---|---|
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera os tipos de rota do Next e roda o TypeScript |
| `npm test` | Testes (Vitest + Testing Library, API simulada pelo MSW) |
| `npm run build && npm start` | Versão de produção |

O CI (`.github/workflows/ci.yml`) roda os quatro primeiros em todo push e pull request.

## Estrutura

```
src/app/            telas (App Router)
src/componentes/    componentes de UI (ui.tsx, estados.tsx, BarraInferior, Player…)
src/lib/contratos/  contratos da API com Zod (fonte: docs/plano/02-arquitetura.md §6)
src/lib/api/        cliente HTTP + queries do TanStack Query
src/lib/auth/       regras de acesso por rota (usadas pelo src/proxy.ts)
src/mocks/          MSW: handlers e seeds que simulam o backend
src/lib/mocks/      dados de teste usados pelas telas atuais
mobile/             app Android (Expo), com dependências próprias
```

## Backend: como conectar

Enquanto o backend não existe, o **MSW** responde às chamadas em `/api/v1` direto no navegador.
Para usar o backend real, em `.env.local`:

```
NEXT_PUBLIC_API_URL=https://api.seu-backend.com/v1
NEXT_PUBLIC_API_MOCKING=off
```

Toda resposta é validada pelos contratos Zod: se o backend devolver algo fora do combinado,
o erro aparece como `contract_mismatch`, não como tela quebrada. As 58 perguntas para alinhar
com o backend estão em `docs/plano/06-revisao-cruzada.md` §7.

Regras de negócio (idade mínima, episódios grátis, prazo de reembolso, saque mínimo, CNPJ do
vendedor) não ficam fixas no front: vêm de `GET /config`.

## Estado atual

- **Telas:** abertura, boas-vindas, entrar/cadastrar/recuperar, início, descobrir, seguindo, minha lista,
  notificações, novela, player, pagamento (Pix/cartão) e aprovado, denúncia, canal do criador e chat,
  conta/configurações/compras, Studio (começar, novelas, nova novela, episódios). Analytics e Ganhos são placeholders.
  As telas ainda leem `src/lib/mocks/dados.ts`; cada fase migra as suas para o cliente da API.
- **Fase 0 (fundação) concluída:** tokens do design system, cores com contraste AA, componentes de estado
  (carregando, vazio, erro, offline), selo de classificação com as faixas ClassInd, contratos + cliente da API,
  MSW, TanStack Query, guardas de rota, testes e CI.
- **Guardas de rota** existem mas ficam desligadas (`TRAMA_GUARDAS=off`) até o login real (Fase 1).
- Compras ainda são simuladas em `localStorage`.

Próximas fases: ver a tabela "Ordem de construção" em `docs/PLANO-FRONTEND.md`.
