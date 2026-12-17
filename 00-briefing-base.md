# 00 — Briefing base do frontend TRAMA

Todos os planos em `docs/plano/` e `docs/estudo/` seguem este briefing. Em caso de conflito, este arquivo vale.

## O produto

A TRAMA é uma rede social de **novelas criadas por IA**. São microdramas em vídeo vertical (9:16), com episódios curtos de 1 a 3 minutos. Há três papéis:

- **Espectador:** descobre, assiste, segue, comenta, salva e compra episódios.
- **Criador:** usa o Studio para criar e publicar novelas feitas com IA (roteiro, personagens, episódios) e acompanha audiência e ganhos.
- **Moderação/admin:** fora do escopo deste plano. Fica só o que o frontend precisa expor, como denúncias e avisos.

Idioma: português do Brasil. Moeda: real (R$). Público: Brasil.

## Regra de trabalho (palavras do usuário)

1. Planejar **todas as telas** por completo **antes** de escrever código.
2. O código do app só começa **depois** de conectar o backend. Até lá, o plano define contratos e mocks.
3. Cada parte é planejada por um modelo especialista.

## Limitação conhecida

Os modelos de tela originais (dois .zip enviados pelo usuário) **não estão disponíveis** nesta sessão. O plano anterior se perdeu com a sessão. Este plano foi refeito a partir do resumo daquela sessão. Todo ponto que dependa do visual exato dos modelos deve ser marcado com **⚑ CONFERIR COM MODELO**. Não invente cores de marca como fato. Proponha e marque.

Fatos herdados dos modelos (via resumo):
- Fontes: Montserrat (títulos) e Inter (texto).
- Modelo 07 diz "temporada completa = 5 episódios", e o modelo 08 diz 24. Solução adotada: o preço e o texto falam em "episódios que faltam", e o número vem do backend.
- A numeração de episódios nos modelos estava fora de sequência. Não use o modelo como fonte para a numeração.

## Stack decidida

- Next.js 16.5 (App Router), React 19.3, TypeScript estrito. Antes de escrever código, ler a documentação que vem em `node_modules/next/dist/docs/`. Em versões novas, `middleware.ts` passou a se chamar `proxy.ts`; conferir na documentação.
- Estilo: Tailwind CSS v4 com tokens em CSS variables.
- Dados: TanStack Query no cliente e Server Components para leitura pública. Mocks com MSW até o backend existir.
- Validação de formulários: Zod.
- Testes: Vitest e Testing Library para unidades, Playwright para fluxos.
- PWA instalável. Mobile-first (375 px), funcionando até 1280 px ou mais.
- Hospedagem prevista: Vercel.

## Convenções

- Rotas em português: `/novela/[slug]`, `/assistir/[slug]/[ep]`, `/c/[handle]` (canal do criador), `/u/[username]` (perfil do espectador), `/studio/...`, `/conta/...`.
- Cada tela recebe um ID: `ESP-xx` (espectador), `SOC-xx` (social), `PAG-xx` (pagamento), `CFG-xx` (configurações/conta), `LEG-xx` (legal), `STU-xx` (Studio), `AUT-xx` (autenticação/onboarding).
- Para cada tela, descrever: rota, objetivo, componentes, estados (carregando, vazio, erro, sem permissão, offline), dados/endpoints, ações, regras de acessibilidade e critério de pronto.
- Quando faltar uma informação do backend, registrar a dúvida como **❓ BACKEND:**. Quando faltar uma decisão de produto, registrar como **◆ DECISÃO:**, sempre com uma recomendação.

## Monetização (proposta, a decidir pelo usuário)

- Alguns episódios grátis por novela (◆ DECISÃO: quantos; sugestão: 3 a 5).
- Compra de episódio avulso (sugestão: R$ 2,90) ou dos "episódios que faltam" da temporada (sugestão: R$ 14,90).
- Assinatura Premium (sugestão: R$ 19,90/mês ou R$ 199,00/ano).
- Pagamento por Pix e cartão. Pix Automático na recorrência: ❓ BACKEND.
- Repasse ao criador e taxa da plataforma: ◆ DECISÃO.
- Reembolso: 7 dias, se nenhum episódio comprado tiver sido assistido (validar com advogado).
- Proibido: loot box, moeda com preço confuso e contagem regressiva falsa.

## Requisitos legais (Brasil) que afetam telas

- ECA Digital (Lei 15.211/2025, em vigor desde 17/03/2026): verificação de idade, contas de menores ligadas a responsável, padrões protetivos por omissão e proibição de loot box. ◆ DECISÃO: aceitar ou não menores de 16 (recomendação: só 16+ no lançamento, com verificação de idade).
- LGPD: consentimento, política de privacidade, exportar e excluir dados, cookies.
- Classificação indicativa (ClassInd): selo em cada novela e episódio. Bloqueio por idade.
- Rotulagem de conteúdo gerado por IA, visível em toda novela.
- CDC: preço total claro, direito de arrependimento, cancelamento da assinatura tão fácil quanto a contratação.
- Marco Civil: canal de denúncia e remoção.
- Acessibilidade: WCAG 2.2 AA e legendas em todos os episódios.
- Nada disso é parecer jurídico. Marcar incertezas com ⚠.

## Arquivos e responsáveis

| Arquivo | Conteúdo |
|---|---|
| `docs/plano/01-design-system.md` | Tokens, tipografia, cores, componentes, contraste |
| `docs/plano/02-arquitetura.md` | Rotas, pastas, camada de API, mocks, auth, PWA, testes, perguntas ao backend |
| `docs/plano/03-espectador.md` | Telas do espectador (ESP, AUT) |
| `docs/plano/04-social-monetizacao.md` | Telas sociais, de pagamento, de conta e legais (SOC, PAG, CFG, LEG) |
| `docs/plano/05-studio.md` | Telas do criador (STU) |
| `docs/estudo/01-mercado-microdrama.md` | Pesquisa de mercado |
| `docs/estudo/02-requisitos-legais-br.md` | Pesquisa legal |
| `docs/plano/06-revisao-cruzada.md` | Revisão: divergências e correções |
| `docs/PLANO-FRONTEND.md` | Resumo final para o usuário |
