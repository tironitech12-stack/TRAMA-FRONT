# TRAMA — 02 · Arquitetura do Frontend

> Responsável: Agente Arquitetura. Segue as decisões fixas de `00-briefing-base.md` (Next.js App Router + TS + Tailwind, shadcn/Radix, lucide, TanStack Query, Zustand, RHF + Zod, MSW, hls.js, Vitest/Playwright, PWA).
> Este documento é a **fonte de verdade** para rotas, contratos de API e camada de dados. Os planos 03/04/05 referenciam rotas e endpoints daqui; se algum precisar de uma rota/endpoint novo, adiciona-se aqui primeiro.

---

## 0. Princípios

1. **Mobile-first, um único app** (espectador + Studio) em um repositório Next.js. Studio é um route group com layout próprio, carregado sob demanda (code-split natural por rota).
2. **Backend-agnóstico**: nenhum componente chama `fetch` direto. Tudo passa por `src/lib/api` → funções tipadas por domínio → hooks TanStack Query em `src/features/<dominio>/api`. Toda resposta é validada com Zod na fronteira (em dev/teste sempre; em produção valida e reporta, sem quebrar — ver §5.1).
3. **Mocks são cidadãos de primeira classe**: MSW roda no browser e no servidor (SSR) com seeds determinísticos. Trocar para o backend real = `NEXT_PUBLIC_API_MOCKS=false` + `API_URL`.
4. **Server Components para páginas públicas/SEO** (novela, canal, personagem, episódio); **Client Components para interação** (player, chat, formulários, feeds infinitos). Dados iniciais do servidor são passados via `HydrationBoundary` do TanStack Query.
5. **Tokens nunca em JS**: sessão em cookies httpOnly; o browser fala com um **BFF fino** (Route Handlers do Next) que injeta o Bearer token (§5.2).
6. **pt-BR, BRL, America/Sao_Paulo** como padrão; textos centralizados (§13).

---

## 1. Stack e versões-alvo

| Área | Escolha |
|---|---|
| Framework | Next.js (App Router, versão estável mais recente), React 19, TypeScript `strict` |
| Estilo | Tailwind CSS v4 com tokens do `01-design-system.md` como CSS variables; `tailwind-merge` + `clsx` (`cn()`), `class-variance-authority` para variantes |
| UI base | shadcn/ui (Radix) copiado para `src/components/ui`, ícones `lucide-react` |
| Dados | `@tanstack/react-query` v5 (+ devtools em dev), `zustand` (+ `persist` onde indicado) |
| Formulários | `react-hook-form` + `@hookform/resolvers/zod` + `zod` |
| Vídeo | `hls.js` (fallback nativo no Safari/iOS) |
| Mocks | `msw` v2 + `@faker-js/faker` (seed fixa) |
| Datas/moeda | `Intl` nativo (`Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})`, `Intl.RelativeTimeFormat`); `date-fns` + `date-fns-tz` só para agendamento no Studio |
| Gráficos (Studio) | `recharts` (lazy, só no Studio) |
| Drag & drop | `@dnd-kit/core` + `@dnd-kit/sortable` (reordenar episódios) |
| Upload | `tus-js-client` **ou** multipart S3 pré-assinado — ver §11.1 (decisão depende do backend) |
| PWA | `@serwist/next` (sucessor do next-pwa) |
| i18n | `next-intl` (só pt-BR no lançamento, estrutura pronta p/ en/es) |
| Testes | Vitest + Testing Library + `msw/node`; Playwright; `@axe-core/playwright` |
| Qualidade | ESLint (next + `@typescript-eslint` + `eslint-plugin-boundaries`), Prettier, `knip` (código morto), Husky + lint-staged, Commitlint (Conventional Commits) |
| Observabilidade | Sentry (erros + performance), `web-vitals` → endpoint de analytics |

Gerenciador de pacotes: **pnpm**. Node LTS fixado em `.nvmrc`.

---

## 2. Estrutura de pastas

```
trama-web/
├─ public/
│  ├─ icons/                     # ícones PWA (192, 512, maskable), apple-touch-icon
│  ├─ splash/                    # apple-touch-startup-image por tamanho
│  ├─ og/                        # OG default
│  ├─ mockServiceWorker.js       # gerado pelo msw init (só usado com mocks ligados)
│  └─ seed-media/                # imagens/HLS de exemplo para mocks (capas Zé Limão etc.)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx              # <html lang="pt-BR">, fontes, Providers, Toaster, SplashGate
│  │  ├─ providers.tsx           # QueryClientProvider, IntlProvider, RealtimeProvider, MSW boot
│  │  ├─ manifest.ts             # Web App Manifest
│  │  ├─ sw.ts                   # service worker (Serwist)
│  │  ├─ robots.ts / sitemap.ts
│  │  ├─ not-found.tsx           # 404 global
│  │  ├─ global-error.tsx        # erro fatal (fora dos layouts)
│  │  ├─ offline/page.tsx        # fallback offline do SW
│  │  ├─ api/                    # BFF (Route Handlers) — ver §5.2
│  │  │  ├─ auth/[action]/route.ts       # login, register, logout, refresh, social
│  │  │  ├─ proxy/[...path]/route.ts     # repassa para API_URL com Bearer
│  │  │  └─ webhooks/revalidate/route.ts # revalidateTag chamado pelo backend
│  │  ├─ (public)/               # sem shell de app; anônimo
│  │  │  ├─ layout.tsx
│  │  │  ├─ boas-vindas/page.tsx
│  │  │  ├─ entrar/page.tsx
│  │  │  ├─ cadastro/page.tsx
│  │  │  ├─ esqueci-senha/page.tsx
│  │  │  ├─ redefinir-senha/page.tsx
│  │  │  ├─ verificar-email/page.tsx
│  │  │  ├─ termos/page.tsx
│  │  │  └─ privacidade/page.tsx
│  │  ├─ (onboarding)/           # logado, sem bottom nav
│  │  │  ├─ layout.tsx
│  │  │  └─ generos/page.tsx
│  │  ├─ (app)/                  # shell espectador: header + bottom nav / sidebar
│  │  │  ├─ layout.tsx           # recebe slot @modal
│  │  │  ├─ @modal/              # rotas interceptadas (ver §3.4)
│  │  │  │  ├─ default.tsx
│  │  │  │  ├─ (.)entrar/page.tsx
│  │  │  │  ├─ (.)novela/[slug]/desbloquear/page.tsx
│  │  │  │  ├─ (.)denunciar/[tipo]/[id]/page.tsx
│  │  │  │  ├─ (.)compartilhar/[tipo]/[id]/page.tsx
│  │  │  │  └─ (.)personagem/[slug]/page.tsx
│  │  │  ├─ page.tsx             # Início
│  │  │  ├─ loading.tsx / error.tsx
│  │  │  ├─ descobrir/page.tsx
│  │  │  ├─ busca/page.tsx
│  │  │  ├─ categoria/[slug]/page.tsx
│  │  │  ├─ novela/[slug]/
│  │  │  │  ├─ layout.tsx         # cabeçalho da novela + abas
│  │  │  │  ├─ page.tsx           # aba Episódios
│  │  │  │  ├─ sobre/page.tsx
│  │  │  │  ├─ relacionados/page.tsx
│  │  │  │  ├─ desbloquear/page.tsx   # paywall em página cheia (acesso direto/refresh)
│  │  │  │  └─ opengraph-image.tsx
│  │  │  ├─ personagem/[slug]/page.tsx
│  │  │  ├─ c/[handle]/
│  │  │  │  ├─ layout.tsx         # capa do canal, seguir, mensagem
│  │  │  │  ├─ page.tsx           # novelas do canal
│  │  │  │  └─ sobre/page.tsx
│  │  │  ├─ u/[username]/page.tsx
│  │  │  ├─ seguindo/page.tsx
│  │  │  ├─ minha-lista/page.tsx
│  │  │  ├─ perfil/
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ editar/page.tsx
│  │  │  ├─ notificacoes/page.tsx
│  │  │  ├─ inbox/
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ [conversationId]/page.tsx
│  │  │  ├─ denunciar/[tipo]/[id]/page.tsx
│  │  │  ├─ compartilhar/[tipo]/[id]/page.tsx
│  │  │  ├─ pagamento/[checkoutId]/
│  │  │  │  ├─ page.tsx           # escolha Pix/Cartão + resumo
│  │  │  │  ├─ pix/page.tsx
│  │  │  │  ├─ cartao/page.tsx
│  │  │  │  ├─ aprovado/page.tsx
│  │  │  │  └─ falhou/page.tsx
│  │  │  ├─ compras/
│  │  │  │  ├─ page.tsx
│  │  │  │  └─ [purchaseId]/page.tsx
│  │  │  ├─ configuracoes/
│  │  │  │  ├─ page.tsx
│  │  │  │  ├─ conta/page.tsx            # e-mail e senha
│  │  │  │  ├─ idioma/page.tsx
│  │  │  │  ├─ privacidade/page.tsx      # conta privada
│  │  │  │  ├─ mensagens/page.tsx        # quem pode enviar mensagens
│  │  │  │  ├─ bloqueados/page.tsx
│  │  │  │  ├─ notificacoes/page.tsx
│  │  │  │  ├─ reproducao/page.tsx
│  │  │  │  ├─ acessibilidade/page.tsx   # legendas e acessibilidade
│  │  │  │  ├─ metodos-pagamento/page.tsx
│  │  │  │  ├─ sessoes/page.tsx          # dispositivos conectados
│  │  │  │  └─ excluir-conta/page.tsx
│  │  │  └─ ajuda/
│  │  │     ├─ page.tsx
│  │  │     ├─ [artigo]/page.tsx
│  │  │     └─ contato/page.tsx
│  │  ├─ (player)/               # tela cheia, sem header/bottom nav
│  │  │  ├─ layout.tsx           # recebe slot @sheet
│  │  │  ├─ @sheet/
│  │  │  │  ├─ default.tsx
│  │  │  │  └─ (.)assistir/[slug]/[episodio]/comentarios/page.tsx
│  │  │  └─ assistir/[slug]/[episodio]/
│  │  │     ├─ page.tsx
│  │  │     └─ comentarios/page.tsx       # versão página (link direto)
│  │  └─ studio/
│  │     ├─ layout.tsx           # header "TRAMA | Studio", bottom nav Studio / sidebar
│  │     ├─ page.tsx             # dashboard
│  │     ├─ comecar/
│  │     │  ├─ layout.tsx        # stepper 1–3
│  │     │  ├─ page.tsx          # redireciona p/ etapa pendente
│  │     │  ├─ perfil/page.tsx
│  │     │  ├─ direitos/page.tsx
│  │     │  └─ recebimentos/page.tsx
│  │     ├─ canal/page.tsx       # editar canal (pós-onboarding)
│  │     ├─ novelas/
│  │     │  ├─ page.tsx
│  │     │  ├─ nova/page.tsx
│  │     │  └─ [novelaId]/
│  │     │     ├─ layout.tsx     # capa, status, seletor de temporada, abas
│  │     │     ├─ page.tsx       # aba Episódios (dnd)
│  │     │     ├─ detalhes/page.tsx
│  │     │     ├─ personagens/page.tsx
│  │     │     ├─ monetizacao/page.tsx
│  │     │     └─ episodios/
│  │     │        ├─ novo/page.tsx
│  │     │        └─ [episodioId]/page.tsx   # editar
│  │     ├─ publicar/page.tsx    # atalho da bottom nav: escolher novela → episódio novo
│  │     ├─ comentarios/page.tsx # moderação de comentários do canal
│  │     ├─ analytics/
│  │     │  ├─ page.tsx
│  │     │  └─ [novelaId]/page.tsx
│  │     └─ ganhos/
│  │        ├─ page.tsx
│  │        ├─ saque/page.tsx
│  │        └─ historico/page.tsx
│  ├─ components/
│  │  ├─ ui/                     # primitivos shadcn estilizados (Button, Input, Sheet, Dialog, Tabs, Chip…)
│  │  ├─ layout/                 # AppHeader, BottomNav, SideNav, StudioHeader, StudioNav, PageHeader
│  │  ├─ media/                  # CoverImage, Avatar, EpisodeThumb, VideoPlayer (wrapper hls)
│  │  ├─ feedback/               # Skeletons, EmptyState, ErrorState, OfflineBanner, Toast helpers
│  │  └─ brand/                  # Logo, SplashGate
│  ├─ features/                  # 1 pasta por domínio (ver §2.1)
│  │  ├─ auth/  onboarding/  catalog/  novela/  player/  search/
│  │  ├─ social/ (follows, likes, lists)  comments/  chat/  notifications/
│  │  ├─ reports/  payments/  profile/  settings/  help/
│  │  └─ studio/ (channel, novelas, episodes, uploads, analytics, earnings)
│  ├─ lib/
│  │  ├─ api/
│  │  │  ├─ client.ts            # apiFetch (wrapper), ApiError, retry, Zod parse
│  │  │  ├─ server.ts            # apiFetch para RSC (lê cookie, chama API_URL direto)
│  │  │  ├─ errors.ts            # tipos de erro + mapeamento → mensagens pt-BR
│  │  │  ├─ pagination.ts        # schemas Page<T> (cursor)
│  │  │  ├─ query-keys.ts        # fábrica de chaves (§9.2)
│  │  │  └─ endpoints/           # 1 arquivo por domínio: auth.ts, novelas.ts, …
│  │  ├─ contracts/              # Zod schemas + tipos inferidos por domínio (§6)
│  │  ├─ realtime/               # interface + implementações ws/polling/mock (§10)
│  │  ├─ auth/                   # session helpers (server), guards, cookies
│  │  ├─ analytics/              # track(), eventos tipados (§14)
│  │  ├─ upload/                 # engine de upload resumível (§11.1)
│  │  ├─ player/                 # hls loader, prefetch, progress reporter
│  │  ├─ format/                 # moeda, números compactos ("124,5 mil"), duração, datas relativas
│  │  ├─ env.ts                  # env validado com Zod (§4)
│  │  └─ utils.ts                # cn(), etc.
│  ├─ stores/                    # Zustand (§9.5)
│  │  ├─ session.ts  player.ts  paywall.ts  upload.ts  ui.ts
│  ├─ mocks/
│  │  ├─ browser.ts / node.ts    # setupWorker / setupServer
│  │  ├─ handlers/               # 1 arquivo por domínio
│  │  ├─ db/                     # “banco” em memória (Map) + factories
│  │  ├─ seeds/                  # dados fixos (Zé Limão, Família Caju…)
│  │  ├─ scenarios.ts            # cenários: default, vazio, erro, lento, novo-usuario, criador-novo
│  │  └─ realtime.ts             # emissor de eventos fake
│  ├─ i18n/
│  │  ├─ request.ts
│  │  └─ messages/pt-BR/*.json   # por domínio
│  ├─ styles/globals.css         # tokens CSS vars + @theme Tailwind
│  ├─ middleware.ts              # guardas de rota (§4) — `proxy.ts` se a versão do Next exigir
│  └─ instrumentation.ts         # boot do MSW node em dev + Sentry server
├─ tests/
│  ├─ e2e/                       # Playwright specs + fixtures
│  └─ setup/                     # vitest.setup.ts, render helpers
├─ .github/workflows/ci.yml
├─ next.config.ts  vitest.config.ts  playwright.config.ts  components.json
└─ .env.example
```

### 2.1 Anatomia de um feature

```
src/features/novela/
├─ api/            # hooks TanStack: useNovela, useEpisodes, useToggleSave… (usa lib/api/endpoints/novelas.ts)
├─ components/     # NovelaHeader, EpisodeList, EpisodeRow, NovelaTabs, AboutSection…
├─ hooks/          # lógica de UI do domínio
├─ utils/
└─ index.ts        # API pública do feature (só isso é importável de fora)
```

**Regras de dependência** (impostas por `eslint-plugin-boundaries`):
`app → features → (components, lib, stores)`; `components/ui` não importa nada de `features`; um feature não importa internals de outro (só o `index.ts`); `mocks` só é importado por `providers.tsx`, `instrumentation.ts` e testes.

---

## 3. Mapa de rotas

Legenda **Acesso**: `A` anônimo permitido · `L` exige login · `C` exige perfil de criador concluído · `C0` exige login (criador ainda em onboarding) · `→A` apenas anônimo (logado é redirecionado).
**Render**: `RSC` = Server Component com dados no servidor (SEO/ISR) · `CSR` = cliente.

### 3.1 Público / Auth / Onboarding

| Tela | Rota | Acesso | Render | Modelo | Notas |
|---|---|---|---|---|---|
| Splash | *(sem rota)* `SplashGate` no root layout | A | CSR | 01 | Exibido no 1º paint do PWA (standalone) enquanto sessão/hidratação resolve; máx. 1,5 s. Splash nativo via manifest + `apple-touch-startup-image`. Rota `/_dev/splash` só em dev. |
| Onboarding (carrossel 3 slides) | `/boas-vindas` | →A | RSC estático | 02 | Mostrado ao anônimo no 1º acesso (cookie `trama_seen_onboarding`). "Começar" → `/cadastro`; "Pular" → `/` como visitante (comportamento definido em ESP-02); "Já tenho conta" → `/entrar`. |
| Login | `/entrar?next=` | →A | CSR | derivada | E-mail+senha, Google/Apple (se backend suportar). `next` validado (só path interno). |
| Cadastro | `/cadastro?next=` | →A | CSR | derivada | Após sucesso → `/generos`. |
| Esqueci a senha | `/esqueci-senha` | A | CSR | 03 | Estado "e-mail enviado". |
| Redefinir senha | `/redefinir-senha?token=` | A | CSR | derivada | Token inválido/expirado → estado de erro com CTA "pedir novo link". |
| Verificar e-mail | `/verificar-email?token=` | A | CSR | derivada | Pendente de decisão backend (§22). |
| Escolha de gêneros | `/generos` | L | CSR | derivada | Só se `user.onboarding.genresChosen=false`; mín. 3 gêneros; "Pular". |
| Termos de uso | `/termos` | A | RSC/SSG | derivada | Conteúdo MDX ou CMS. |
| Política de privacidade | `/privacidade` | A | RSC/SSG | derivada | |

### 3.2 App Espectador `(app)` e `(player)`

| Tela | Rota | Acesso | Render | Modelo | Notas |
|---|---|---|---|---|---|
| Início | `/` | A | RSC shell + CSR seções | 04 | Chips de gênero (`?genero=`), hero carrossel, "Continuar assistindo" (só L), "Em alta", trilhos por gênero. Anônimo que nunca viu onboarding → redirect `/boas-vindas`. |
| Descobrir | `/descobrir` | A | RSC + CSR | 05 | Barra de busca (foco → `/busca`), chips, "Em alta na busca", "Explore por categoria". |
| Busca / resultados | `/busca?q=&tipo=novelas\|canais\|personagens&genero=` | A | CSR | derivada | Sem `q`: recentes + sugestões. Debounce 300 ms, URL é a fonte de verdade. |
| Categoria | `/categoria/[slug]` | A | RSC (ISR 5 min) | derivada | Grade infinita, ordenar (populares/recentes). |
| Novela — Episódios | `/novela/[slug]` | A | RSC (ISR 60 s) + CSR para estado do usuário | 07 | Layout compartilhado com abas; seletor de temporada `?temporada=`. Cadeado por episódio vem de `entitlements`. |
| Novela — Sobre | `/novela/[slug]/sobre` | A | RSC | 07 | Sinopse, classificação, badge "Produzida com IA", personagens, canal. |
| Novela — Relacionados | `/novela/[slug]/relacionados` | A | RSC | 07 | |
| Paywall | `/novela/[slug]/desbloquear?ep=` | L | CSR | 07 | **Modal interceptado** quando navegado dentro do app; página cheia em acesso direto. Anônimo → modal de login. |
| Player / episódio | `/assistir/[slug]/[episodio]` | A (grátis) / L+entitlement (pago) | RSC metadados + CSR player | derivada | `episodio` = `t1e04` (temporada+número). Swipe vertical = próximo/anterior. Ep. bloqueado → abre paywall por cima. |
| Comentários do episódio | `/assistir/[slug]/[episodio]/comentarios` | A ler / L escrever | CSR | derivada | **Bottom sheet interceptado** sobre o player; página cheia em acesso direto. |
| Personagem | `/personagem/[slug]` | A | RSC | derivada | Também **modal interceptado** a partir de "Sobre". |
| Canal do criador | `/c/[handle]` e `/c/[handle]/sobre` | A | RSC (ISR) | derivada | Seguir canal, "Mensagem" (→ inbox), lista de novelas. |
| Perfil público de usuário | `/u/[username]` | A | RSC | derivada | Respeita conta privada (mostra estado "Conta privada"). |
| Seguindo | `/seguindo` | L | CSR | derivada | Abas: Novelas · Canais; feed de novos episódios das seguidas. Anônimo → CTA de login (não redirect). |
| Minha lista | `/minha-lista` | L | CSR | 12 | Salvos + "Continuar assistindo"; empty state ilustrado. |
| Perfil próprio | `/perfil` | L | CSR | derivada | Atalhos: Minha lista, Compras, Configurações, "Seja criador"/"Ir para o Studio". |
| Editar perfil | `/perfil/editar` | L | CSR | derivada | Também acessado por Configurações › Editar perfil. |
| Notificações | `/notificacoes?aba=todas\|novelas\|interacoes` | L | CSR | 06 | Agrupadas Hoje/Ontem/Esta semana/Anteriores; marcar todas como lidas. |
| Inbox | `/inbox` | L | CSR | derivada | Lista de conversas + solicitações de mensagem. |
| Conversa | `/inbox/[conversationId]` | L | CSR | 11 | Também `/inbox/novo?para=@handle` resolve/cria conversa e redireciona. Esconde bottom nav (input fixo). |
| Denunciar | `/denunciar/[tipo]/[id]` (`tipo` = episodio\|novela\|comentario\|usuario\|canal\|mensagem) | L | CSR | 10 | **Modal interceptado** (sheet) no app; página cheia em acesso direto. |
| Compartilhar | `/compartilhar/[tipo]/[id]` | A | CSR | derivada | Usa `navigator.share` quando existe; senão sheet interceptado com copiar link/WhatsApp. |
| Pagamento (escolha do método) | `/pagamento/[checkoutId]` | L | CSR | 08 | Resumo do pedido, Pix/Cartão. |
| Pix | `/pagamento/[checkoutId]/pix` | L | CSR | derivada | QR + copia-e-cola + contagem regressiva; aguarda confirmação (realtime/polling). |
| Cartão | `/pagamento/[checkoutId]/cartao` | L | CSR | derivada | Formulário tokenizado pelo PSP (campos hospedados/iframe) — nunca enviamos PAN ao nosso backend. |
| Pagamento aprovado | `/pagamento/[checkoutId]/aprovado` | L | CSR | 09 | CTA "Assistir agora" → próximo episódio desbloqueado. |
| Pagamento falhou | `/pagamento/[checkoutId]/falhou` | L | CSR | derivada | Motivo + "Tentar novamente" / "Trocar método". |
| Compras | `/compras` | L | CSR | derivada | Histórico; filtro por status. |
| Detalhe da compra | `/compras/[purchaseId]` | L | CSR | derivada | Recibo, itens desbloqueados, ajuda/reembolso. |
| Configurações | `/configuracoes` | L | CSR | 13 | Seções Conta/Privacidade/Preferências/Pagamentos/Suporte + "Sair da conta". |
| ↳ E-mail e senha | `/configuracoes/conta` | L | CSR | derivada | |
| ↳ Idioma | `/configuracoes/idioma` | L | CSR | derivada | |
| ↳ Conta privada | `/configuracoes/privacidade` | L | CSR | derivada | |
| ↳ Quem pode enviar mensagens | `/configuracoes/mensagens` | L | CSR | derivada | Todos / Quem eu sigo / Ninguém. |
| ↳ Bloqueados | `/configuracoes/bloqueados` | L | CSR | derivada | |
| ↳ Notificações | `/configuracoes/notificacoes` | L | CSR | derivada | Push (Web Push), e-mail, por tipo. |
| ↳ Reprodução automática | `/configuracoes/reproducao` | L | CSR | derivada | Autoplay próximo ep., dados móveis, qualidade. |
| ↳ Legendas e acessibilidade | `/configuracoes/acessibilidade` | L | CSR | derivada | Legendas on/off, tamanho, reduzir movimento. |
| ↳ Compras | → `/compras` | L | — | — | Link. |
| ↳ Métodos de pagamento | `/configuracoes/metodos-pagamento` | L | CSR | derivada | Cartões salvos (tokenizados) — remover/definir padrão. |
| ↳ Sessões | `/configuracoes/sessoes` | L | CSR | derivada | Encerrar outras sessões. |
| ↳ Excluir conta | `/configuracoes/excluir-conta` | L | CSR | derivada | Confirmação por digitação + senha (LGPD). |
| Central de ajuda | `/ajuda`, `/ajuda/[artigo]`, `/ajuda/contato` | A | RSC | derivada | |
| Offline | `/offline` | A | estático | derivada | Servido pelo SW como fallback de navegação. |
| 404 | `not-found.tsx` (global e por segmento: novela/canal/episódio inexistente) | A | RSC | derivada | |
| Erro | `error.tsx` por route group + `global-error.tsx` | A | CSR | derivada | Botão "Tentar de novo" (`reset()`), ID do erro (Sentry). |

### 3.3 TRAMA Studio `/studio`

| Tela | Rota | Acesso | Render | Modelo | Notas |
|---|---|---|---|---|---|
| Onboarding criador (entrada) | `/studio/comecar` | C0 | CSR | 14 | Redireciona p/ 1ª etapa pendente. |
| ↳ Etapa 1 — Perfil do canal | `/studio/comecar/perfil` | C0 | CSR | 14 | Nome, @usuário (checagem de disponibilidade com debounce), categoria, sobre (160), avatar, capa opcional. |
| ↳ Etapa 2 — Direitos | `/studio/comecar/direitos` | C0 | CSR | derivada | Aceite dos termos de criador + declaração de direitos/uso de IA. |
| ↳ Etapa 3 — Recebimentos | `/studio/comecar/recebimentos` | C0 | CSR | derivada | Tipo PF/PJ, CPF/CNPJ, chave Pix ou conta. Pode "Configurar depois" (sem monetização até concluir). |
| Dashboard | `/studio` | C | CSR | derivada | KPIs (views 7d, seguidores, receita), últimos episódios, atalhos. |
| Editar canal | `/studio/canal` | C | CSR | derivada | Reusa form da etapa 1. |
| Minhas novelas | `/studio/novelas?status=` | C | CSR | derivada | Filtro publicada/rascunho/arquivada. |
| Nova novela | `/studio/novelas/nova` | C | CSR | 15 | Autosave de rascunho (local + `PATCH`). "Produzida com IA" obrigatório declarar. |
| Gerenciar novela — Episódios | `/studio/novelas/[novelaId]?temporada=` | C (dono) | CSR | 16 | Lista com dnd p/ reordenar, status Publicada/Agendado/Rascunho/Processando/Falhou, menu ⋮. |
| ↳ Detalhes | `/studio/novelas/[novelaId]/detalhes` | C | CSR | 16 | Mesmo form de "Nova novela" em modo edição + temporadas. |
| ↳ Personagens | `/studio/novelas/[novelaId]/personagens` | C | CSR | derivada | CRUD personagens (nome, imagem, descrição). |
| ↳ Monetização | `/studio/novelas/[novelaId]/monetizacao` | C | CSR | 16 | Episódios grátis iniciais, preço por episódio, preço da temporada, prévia do paywall. |
| Publicar episódio (novo) | `/studio/novelas/[novelaId]/episodios/novo` | C | CSR | derivada | Upload de vídeo + capa, título, nº, descrição, teaser, grátis/pago, publicar agora/agendar. |
| Editar episódio | `/studio/novelas/[novelaId]/episodios/[episodioId]` | C | CSR | derivada | Mesmo form; substituir vídeo; despublicar; excluir. |
| Publicar (atalho da nav) | `/studio/publicar` | C | CSR | derivada | Escolhe novela (ou cria) → redireciona p/ `episodios/novo`. Se houver upload em andamento, mostra-o. |
| Comentários (moderação) | `/studio/comentarios` | C | CSR | derivada | Fixar, ocultar, responder, denunciar. |
| Analytics geral | `/studio/analytics?periodo=7d\|28d\|90d` | C | CSR | derivada | Views, tempo assistido, retenção, conversão do paywall, seguidores. |
| Analytics da novela | `/studio/analytics/[novelaId]` | C | CSR | derivada | Retenção por episódio (funil), receita por episódio. |
| Ganhos | `/studio/ganhos` | C | CSR | derivada | Saldo disponível/pendente, extrato. |
| Solicitar saque | `/studio/ganhos/saque` | C | CSR | derivada | Valor, destino (Pix cadastrado), confirmação. |
| Extrato e histórico | `/studio/ganhos/historico?mes=` | C | CSR | derivada | Extrato mensal + exportação (STU-23); saques também na aba de `/studio/ganhos`. |

### 3.4 Rotas interceptadas (modais/sheets)

Implementadas com **parallel routes** (`@modal` em `(app)/layout.tsx`, `@sheet` em `(player)/layout.tsx`) + **intercepting routes** `(.)`. Cada uma tem a página "real" equivalente para acesso direto/refresh/compartilhamento.

| Slot | Intercepta | Apresentação | Fechar |
|---|---|---|---|
| `@modal/(.)novela/[slug]/desbloquear` | Paywall | Dialog centralizado (mobile: dialog alto como no modelo 07) | `router.back()`; "Agora não" |
| `@modal/(.)denunciar/[tipo]/[id]` | Denúncia | Sheet de baixo, altura cheia em mobile | back |
| `@modal/(.)entrar` | Login contextual (ação de anônimo: curtir, seguir, salvar, comentar, comprar) | Sheet com login/cadastro rápidos; preserva `next` | back |
| `@modal/(.)compartilhar/[tipo]/[id]` | Compartilhar | Sheet | back |
| `@modal/(.)personagem/[slug]` | Personagem (a partir de "Sobre") | Sheet | back |
| `@sheet/(.)assistir/[slug]/[episodio]/comentarios` | Comentários sobre o player | Bottom sheet 70% com vídeo continuando atrás | back / arrastar p/ baixo |

Observação: o paywall disparado **automaticamente** pelo player (fim do episódio grátis) usa o mesmo componente `PaywallModal` (nome do 01) controlado pelo `paywallStore`, e faz `router.push('/novela/[slug]/desbloquear?ep=…')` para que back feche e o estado seja compartilhável.

### 3.5 Redirecionamentos e aliases

- `/novela/[slug]/episodios` → `/novela/[slug]` (308).
- `/@[handle]` → `/c/[handle]` (rewrite, se handle de canal) — opcional.
- `/studio/novelas/[id]/episodios` → `/studio/novelas/[id]`.
- Slugs antigos de novela (renomeada) → backend devolve `301` com `Location`/`canonicalSlug`; RSC chama `permanentRedirect()`.


### 3.6 Rotas adicionadas pela revisão cruzada (ver 06 §1)
| Tela | Rota | Acesso | Render | Spec |
|---|---|---|---|---|
| Verificação de idade / conta de menor | `/cadastro/idade`, `/cadastro/responsavel` | →A / L | CSR | ESP-23 |
| Aceite do responsável (flag) | `/responsavel/[token]` | A (login do adulto) | CSR | SOC-44 |
| Histórico | `/perfil/historico` | L | CSR | ESP-19 |
| Denúncia enviada (protocolo) | `/denunciar/enviada?protocolo=` | A | CSR | SOC-11 |
| Acompanhar denúncia | `/denuncias/acompanhar?protocolo=` | A | CSR | SOC-40 |
| Processando pagamento | `/pagamento/[checkoutId]/processando` | L | CSR | SOC-18 |
| Pedir reembolso | `/compras/[purchaseId]/reembolso` | L | CSR | SOC-39 |
| Premium (flag `premium`, off no MVP) | `/premium` | A | CSR | SOC-24 |
| Privacidade e dados | `/configuracoes/privacidade-dados` | L | CSR | SOC-42 |
| Minhas denúncias | `/configuracoes/denuncias`, `/configuracoes/denuncias/[reportId]` | L | CSR | SOC-43 |
| Supervisão familiar (flag) | `/configuracoes/supervisao` | L | CSR | SOC-44 |
| Direitos autorais (notificação) | `/ajuda/direitos-autorais` | A | CSR | SOC-41 |
| Decisão de moderação | `/ajuda/decisoes/[decisionId]` | L | CSR | SOC-46 |
| Sobre a TRAMA (fornecedor) | `/sobre` | A | SSG | SOC-45 |
| Documentos legais extras | `/termos-de-compra`, `/termos-do-criador`, `/diretrizes`, `/politica-de-ia`, `/cookies` | A | SSG | SOC-36 |
| Studio — conclusão do onboarding | `/studio/comecar/concluido` | C | CSR | STU-04 |
| Studio — temporadas | `/studio/novelas/[novelaId]/temporadas` | C (dono) | CSR | STU-13 |
| Studio — classificação | `/studio/novelas/[novelaId]/classificacao` | C (dono) | CSR | STU-29 |
| Studio — status do episódio | `/studio/novelas/[novelaId]/episodios/[episodioId]/status` | C (dono) | CSR | STU-17 |
| Studio — analytics do episódio | `/studio/analytics/[novelaId]/episodios/[episodioId]` | C | CSR | STU-20 |
| Studio — mensagens | `/studio/mensagens`, `/studio/mensagens/[conversationId]` | C | CSR | STU-25 |
| Studio — configurações | `/studio/configuracoes`, `/studio/configuracoes/recebimentos` | C | CSR | STU-26/27 |
| Studio — notificações | `/studio/notificacoes` | C | CSR | STU-28 |
| Studio — status da conta | `/studio/status`, `/studio/status/[caseId]` | C | CSR | STU-30 |

Sem rota própria (estado/overlay): banner de cookies (ESP-22, root layout) e `AgeGate` (ESP-24, sobre novela/player).

---

## 4. Guardas de rota, sessão e redirecionamentos

### 4.1 Estados de sessão

| Estado | Como se detecta | Fonte |
|---|---|---|
| `anon` | Sem cookie `trama_at`/`trama_rt` | cookie |
| `user` | Sessão válida, `roles` não contém `creator` | claims do access token (JWT) lidos no middleware **sem chamada de rede** (verificação de assinatura com JWKS em cache; se o backend não emitir JWT, cookie auxiliar não-sensível `trama_role` assinado pelo BFF) |
| `creator_onboarding` | `roles` contém `creator` e `creatorStatus != 'active'` | idem |
| `creator` | `creatorStatus = 'active'` | idem |

### 4.2 Middleware (`src/middleware.ts`)

Matcher exclui `_next`, `api`, arquivos estáticos, `sw.js`, `manifest.webmanifest`.

Regras (em ordem):
1. **Access token expirado mas refresh presente** → deixa passar; o BFF renova na primeira chamada (o middleware não faz rede). Para RSC protegidas, `lib/auth/server.ts#requireSession()` tenta refresh server-side antes de redirecionar.
2. Rota `→A` (`/entrar`, `/cadastro`, `/boas-vindas`) com sessão → redirect `/` (ou `next`).
3. Rota `L` sem sessão → redirect `/entrar?next=<path+query>`. Exceções que **não redirecionam** e mostram CTA de login inline: `/seguindo`, `/minha-lista`, `/perfil` (melhor para conversão; tela "Entre para ver sua lista").
4. `/` para anônimo sem cookie `trama_seen_onboarding` → `/boas-vindas`.
5. Usuário logado com `onboarding.genresChosen=false` (claim/cookie `trama_ob=1`) acessando `(app)` → `/generos` (uma vez; "Pular" grava a flag).
6. `/studio/**` (exceto `/studio/comecar/**`):
   - anon → `/entrar?next=/studio`
   - `user` (não criador) → `/studio/comecar` (que mostra intro "Comece a criar" e cria o perfil de criador ao concluir etapa 1)
   - `creator_onboarding` → `/studio/comecar` (etapa pendente)
7. `/studio/comecar/**` com `creator` ativo → `/studio`.
8. Rotas de pagamento com `checkoutId` de outro usuário → o backend devolve 404; tratado na página (não no middleware).

O middleware também: aplica **headers de segurança/CSP com nonce** (§17), seta `x-pathname` para analytics de servidor, e lê `Accept-Language` só para futuro i18n.

### 4.3 Guardas no cliente

- `<RequireAuth action="curtir">` / hook `useRequireAuth()`: em ações que exigem login, abre `@modal/(.)entrar` com `next` = URL atual + `intent` (ex.: `intent=follow:channel_123`) para executar a ação automaticamente após login.
- `<RequireEntitlement episodeId>` no player: sem entitlement → paywall.
- Propriedade de recurso no Studio (novela de outro criador) → API 403/404 → `notFound()`.

### 4.4 Variáveis de ambiente (`src/lib/env.ts`, validadas com Zod)

| Variável | Escopo | Uso |
|---|---|---|
| `API_URL` | server | Base do backend real (ex.: `https://api.trama.app/v1`) — usada pelo BFF e RSC |
| `NEXT_PUBLIC_API_BASE` | client | Base que o browser usa; padrão `/api/proxy` (BFF) |
| `NEXT_PUBLIC_API_MOCKS` | ambos | `true` liga MSW (browser + node) |
| `NEXT_PUBLIC_MOCK_SCENARIO` | ambos | `default` \| `vazio` \| `erro` \| `lento` \| `novo-usuario` \| `criador-novo` |
| `NEXT_PUBLIC_REALTIME_URL` | client | `wss://…`; vazio → polling |
| `NEXT_PUBLIC_SITE_URL` | ambos | URLs canônicas/OG |
| `NEXT_PUBLIC_CDN_URL` | ambos | domínio de imagens/vídeo (next/image `remotePatterns`, CSP) |
| `NEXT_PUBLIC_PSP_PUBLIC_KEY` | client | chave pública do PSP p/ tokenização de cartão |
| `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_AUTH_TOKEN` | — | erros |
| `NEXT_PUBLIC_ANALYTICS_URL` | client | coletor de eventos de produto |
| `AUTH_COOKIE_DOMAIN`, `AUTH_COOKIE_SECURE` | server | cookies |
| `REVALIDATE_SECRET` | server | webhook de revalidação |

> **NEXT_PUBLIC_API_URL**: mantido como alias aceito por `env.ts` (mapeado para `NEXT_PUBLIC_API_BASE`) para compatibilidade com o combinado no briefing. Em modo "sem BFF" (se o backend emitir cookies httpOnly no mesmo domínio-pai), `NEXT_PUBLIC_API_BASE=https://api.trama.app/v1` e o proxy é desligado.

---

## 5. Camada de dados — cliente HTTP

### 5.1 `apiFetch` (wrapper)

```ts
// ilustrativo
type ApiOptions<S extends z.ZodTypeAny> = {
  method?: 'GET'|'POST'|'PUT'|'PATCH'|'DELETE';
  body?: unknown;                 // JSON por padrão; FormData passa direto
  query?: Record<string, string|number|boolean|undefined|string[]>;
  schema: S;                      // Zod da resposta (obrigatório)
  signal?: AbortSignal;           // TanStack passa o signal
  idempotencyKey?: string;        // POST de pagamento/saque/publicação
  retry?: number;                 // padrão: 0 para mutações, 2 para GET (só em rede/5xx/429)
  timeoutMs?: number;             // padrão 15s; uploads não passam por aqui
};
export async function apiFetch<S extends z.ZodTypeAny>(path: string, o: ApiOptions<S>): Promise<z.infer<S>>;
```

Comportamento:
- Prefixa `NEXT_PUBLIC_API_BASE`; serializa query (arrays repetidos `genero=a&genero=b`).
- Headers: `Accept: application/json`, `Content-Type` (se JSON), `X-Request-Id` (uuid), `X-Client: trama-web/<versão>`, `Accept-Language: pt-BR`, `Idempotency-Key` quando aplicável.
- `credentials: 'include'` (cookies httpOnly do BFF).
- **401** → uma única tentativa de `POST /api/auth/refresh` (com *single-flight*: promessas concorrentes aguardam o mesmo refresh) → repete a requisição. Se o refresh falhar → `sessionStore.expire()` → toast "Sua sessão expirou" + abre login.
- **Retry** com backoff exponencial + jitter (300 ms, 900 ms) para GET em `NetworkError`, 502/503/504; respeita `Retry-After` em 429.
- Respostas `204` → `undefined`. Respostas JSON parseadas com `schema.safeParse`: em dev/teste lança `ContractError`; em produção loga no Sentry (com path e issues) e retorna `data` como está (degradação graciosa).
- Envelope de erro padronizado (proposta ao backend, RFC 9457 *problem+json*):
  ```json
  { "type": "https://trama.app/errors/insufficient-entitlement", "title": "...", "status": 402,
    "code": "EPISODE_LOCKED", "detail": "…", "fields": { "email": ["já cadastrado"] }, "requestId": "…" }
  ```

### 5.2 BFF e tokens

- `POST /api/auth/login|register|social|refresh|logout` (Route Handlers) chamam o backend, recebem `{accessToken, refreshToken, expiresIn, user}` e gravam:
  - `trama_at` (httpOnly, Secure, SameSite=Lax, Path=/, ~15 min)
  - `trama_rt` (httpOnly, Secure, SameSite=Strict, Path=/api/auth, ~30 dias, rotação a cada refresh)
  - devolvem só `user` ao browser.
- `/api/proxy/[...path]` repassa método/corpo/query para `API_URL`, injeta `Authorization: Bearer <trama_at>`, repassa `X-Request-Id`, `Idempotency-Key`, `Accept-Language`, faz streaming da resposta (inclusive SSE se for usado) e **nunca** repassa `Set-Cookie` do backend. Proteção CSRF: exige header `X-Requested-With: trama` + checagem de `Origin` em métodos não-GET.
- RSC usam `lib/api/server.ts` que lê cookies via `cookies()` e chama `API_URL` direto (sem passar pelo proxy), com `next: { revalidate, tags }` em páginas públicas.
- Se o backend preferir emitir ele mesmo cookies httpOnly em `.trama.app`, o BFF de proxy é desligado (§4.4) e o refresh vira `POST /auth/refresh` direto — a interface do `apiFetch` não muda.

### 5.3 Erros tipados

```ts
type ApiErrorKind =
  | 'network' | 'timeout' | 'aborted'
  | 'unauthorized'      // 401 pós-refresh
  | 'forbidden'         // 403
  | 'not_found'         // 404
  | 'conflict'          // 409 (ex.: @usuário em uso)
  | 'validation'        // 422 com fields
  | 'payment_required'  // 402 (episódio bloqueado)
  | 'rate_limited'      // 429
  | 'server'            // 5xx
  | 'contract';         // resposta fora do schema
class ApiError extends Error { kind; status; code?; fields?; requestId?; retryAfter? }
```
- `lib/api/errors.ts#toUserMessage(err)` → mensagem pt-BR (catálogo i18n `errors.*` por `code`, fallback por `kind`).
- Formulários: `applyFieldErrors(form, err)` mapeia `fields` para `setError` do RHF.
- `payment_required` no player abre o paywall; `unauthorized` abre login; `not_found` em RSC chama `notFound()`.

### 5.4 Paginação

Cursor-based em todas as listas:
```ts
const Page = <T extends z.ZodTypeAny>(item: T) => z.object({
  items: z.array(item), nextCursor: z.string().nullable(), total: z.number().int().optional() });
```
Query params: `?cursor=&limit=` (padrão 20, máx. 50).

---

## 6. Contratos — modelos de dados (TypeScript)

> Os tipos abaixo são derivados dos schemas Zod em `src/lib/contracts/<dominio>.ts` (`export type Novela = z.infer<typeof NovelaSchema>`). IDs são strings opacas com prefixo (`usr_`, `ch_`, `nov_`, `sea_`, `ep_`…). Datas ISO-8601 UTC (`string`). Dinheiro **sempre em centavos** (`amountCents: number`, `currency: 'BRL'`).

```ts
// ---------- comuns ----------
type ID = string; type ISODate = string;
interface Money { amountCents: number; currency: 'BRL' }
interface ImageAsset { url: string; width: number; height: number; blurhash?: string; alt?: string }
type AgeRating = 'L' | '6' | '10' | '12' | '14' | '16' | '18';   // faixas ClassInd vigentes (6 incluída na revisão cruzada)
interface Genre { id: ID; slug: string; name: string; color?: string; icon?: string } // "humor", "comedia", "drama"...

// ---------- usuários ----------
interface User {
  id: ID; username: string; displayName: string; avatar?: ImageAsset; bio?: string;
  roles: Array<'viewer' | 'creator' | 'admin'>;
  isPrivate: boolean; isVerified: boolean;
  stats: { following: number; followers: number; savedCount: number };
  createdAt: ISODate;
}
interface Me extends User {
  email: string; emailVerified: boolean; locale: 'pt-BR' | string; timezone: string;
  onboarding: { genresChosen: boolean; favoriteGenreIds: ID[] };
  creator?: { channelId: ID; status: 'onboarding' | 'active' | 'suspended'; onboardingStep: 1 | 2 | 3 | 'done' };
  preferences: UserPreferences;
  unread: { notifications: number; messages: number };
}
interface UserPreferences {
  autoplayNext: boolean; autoplayOnCellular: boolean; videoQuality: 'auto' | '480p' | '720p' | '1080p';
  captions: { enabled: boolean; size: 'sm' | 'md' | 'lg' }; reduceMotion: boolean;
  dmPolicy: 'everyone' | 'following' | 'nobody';
  notifications: Record<NotificationType, { push: boolean; email: boolean }>;
}

// ---------- criador / canal ----------
interface Channel {
  id: ID; handle: string; name: string; avatar?: ImageAsset; cover?: ImageAsset;
  about?: string; category: Genre; isVerified: boolean; ownerId: ID;
  stats: { followers: number; novelas: number; totalViews: number };
  viewer?: { isFollowing: boolean; canMessage: boolean };   // presente quando logado
}
interface CreatorProfile {  // privado, Studio
  channelId: ID; status: 'onboarding' | 'active' | 'suspended'; onboardingStep: 1 | 2 | 3 | 'done';
  rightsAcceptedAt?: ISODate; termsVersion?: string;
  payout?: PayoutAccount; monetizationEnabled: boolean;
}
interface PayoutAccount {
  holderType: 'PF' | 'PJ'; holderName: string; documentMasked: string;   // ***.456.789-**
  method: 'pix' | 'bank';
  pixKeyType?: 'cpf' | 'cnpj' | 'email' | 'phone' | 'random'; pixKeyMasked?: string;
  bank?: { code: string; agency: string; accountMasked: string; type: 'checking' | 'savings' };
  status: 'pending_verification' | 'verified' | 'rejected';
}

// ---------- catálogo ----------
type NovelaStatus = 'draft' | 'published' | 'archived' | 'under_review' | 'removed';
interface NovelaSummary {
  id: ID; slug: string; title: string; cover: ImageAsset; poster?: ImageAsset; // poster 2:3, cover 16:9
  genres: Genre[]; ageRating: AgeRating; aiGenerated: boolean;
  runStatus: 'ongoing' | 'completed';                    // "Série em andamento"
  format: 'series' | 'miniseries' | 'single';            // "Série de episódios"
  channel: Pick<Channel, 'id' | 'handle' | 'name' | 'avatar' | 'isVerified'>;
  stats: { views: number; episodes: number; followers: number };
  badges?: Array<'new' | 'trending' | 'new_episode'>;
}
interface Novela extends NovelaSummary {
  synopsis: string; language: string; tags: string[];
  seasons: SeasonSummary[]; characters: Character[];
  monetization: { freeEpisodes: number; pricePerEpisode?: Money; seasonPrices: Record<ID, Money> };
  publishedAt?: ISODate; updatedAt: ISODate;
  viewer?: { isSaved: boolean; isFollowing: boolean; progress?: ContinueWatching };
}
interface SeasonSummary { id: ID; number: number; title?: string; episodeCount: number; price?: Money }
interface Season extends SeasonSummary { episodes: EpisodeSummary[] }

type EpisodeStatus = 'draft' | 'processing' | 'failed' | 'scheduled' | 'published' | 'unpublished';
interface EpisodeSummary {
  id: ID; novelaId: ID; seasonId: ID; number: number; code: string;  // "t1e04"
  title: string; thumbnail: ImageAsset; durationSec: number;
  access: 'free' | 'paid'; price?: Money;
  publishedAt?: ISODate; stats: { views: number; likes: number; comments: number };
  viewer?: { locked: boolean; liked: boolean; progressSec?: number; completed?: boolean };
}
interface Episode extends EpisodeSummary {
  description?: string; isTeaser: boolean;
  playback?: PlaybackInfo;                           // só se desbloqueado
  next?: Pick<EpisodeSummary, 'id' | 'code' | 'title' | 'thumbnail' | 'access'> & { locked: boolean };
  prev?: Pick<EpisodeSummary, 'id' | 'code'>;
}
interface PlaybackInfo {
  hlsUrl: string; expiresAt: ISODate;               // URL assinada
  captions: Array<{ lang: string; label: string; url: string }>;
  posterUrl: string; storyboardVttUrl?: string;
  introEndSec?: number; creditsStartSec?: number;   // "pular abertura", autoplay no fim
}
interface StudioEpisode extends EpisodeSummary {   // visão do criador
  status: EpisodeStatus; scheduledFor?: ISODate; position: number;
  video?: { assetId: ID; status: 'uploading' | 'processing' | 'ready' | 'failed'; error?: string };
}
interface Character {
  id: ID; slug: string; name: string; image: ImageAsset; shortBio: string; bio?: string;
  novelaIds: ID[];                                   // ex.: Zé Limão aparece em várias
}

// ---------- engajamento ----------
interface ContinueWatching { novela: NovelaSummary; episode: EpisodeSummary; progressSec: number; updatedAt: ISODate }
interface Comment {
  id: ID; episodeId: ID; author: Pick<User, 'id' | 'username' | 'displayName' | 'avatar' | 'isVerified'> & { isCreator: boolean };
  body: string; createdAt: ISODate; editedAt?: ISODate;
  parentId?: ID; replyCount: number; likeCount: number; isPinned: boolean;
  status: 'visible' | 'hidden' | 'deleted';
  viewer?: { liked: boolean; canEdit: boolean; canDelete: boolean };
  timestampSec?: number;                             // comentário em momento do vídeo (opcional)
}

// ---------- chat ----------
interface Conversation {
  id: ID; kind: 'direct';
  participants: Array<Pick<User, 'id' | 'username' | 'displayName' | 'avatar' | 'isVerified'> & { role: 'viewer' | 'creator'; channelHandle?: string }>;
  lastMessage?: Message; unreadCount: number; muted: boolean;
  state: 'active' | 'request' | 'blocked';          // "solicitações de mensagem"
  updatedAt: ISODate;
}
type MessageAttachment =
  | { type: 'episode'; episode: Pick<EpisodeSummary, 'id' | 'code' | 'title' | 'thumbnail' | 'durationSec'> & { novelaSlug: string; isTeaser: boolean } }
  | { type: 'novela'; novela: Pick<NovelaSummary, 'id' | 'slug' | 'title' | 'cover'> }
  | { type: 'image'; image: ImageAsset };
interface Message {
  id: ID; conversationId: ID; senderId: ID; body?: string; attachment?: MessageAttachment;
  createdAt: ISODate; status: 'sending' | 'sent' | 'delivered' | 'read' | 'failed';  // ✓✓ do modelo 11
  clientId?: string;                                 // dedupe do envio otimista
}

// ---------- notificações ----------
type NotificationType =
  | 'new_episode' | 'novela_update' | 'episode_scheduled'          // aba "Novelas"
  | 'comment_reply' | 'comment_like' | 'new_follower' | 'mention' | 'message' // aba "Interações"
  | 'purchase_confirmed' | 'payout_paid' | 'system';
interface Notification {
  id: ID; type: NotificationType; group: 'novelas' | 'interacoes' | 'sistema';
  title: string; body?: string; image?: ImageAsset; actor?: Pick<User, 'id' | 'displayName' | 'avatar'>;
  href: string;                                      // rota interna de destino
  createdAt: ISODate; readAt?: ISODate;
}

// ---------- denúncias ----------
type ReportReason = 'violence' | 'harassment_hate' | 'sexual' | 'copyright' | 'spam_fraud' | 'other';
interface ReportInput { targetType: 'episode' | 'novela' | 'comment' | 'user' | 'channel' | 'message'; targetId: ID; reason: ReportReason; description?: string }
interface Report extends ReportInput { id: ID; status: 'received' | 'in_review' | 'actioned' | 'dismissed'; createdAt: ISODate }

// ---------- pagamentos ----------
interface Offer {   // opções do paywall
  id: ID; kind: 'episode' | 'season' | 'bundle';
  title: string; description: string;              // "Desbloqueia os Episódios 04 ao 08 (5 episódios)"
  price: Money; compareAt?: Money; recommended: boolean;
  unlocks: { episodeIds: ID[]; seasonId?: ID };
}
interface Checkout {
  id: ID; status: 'open' | 'pending_payment' | 'paid' | 'failed' | 'expired' | 'canceled';
  offer: Offer; novela: Pick<NovelaSummary, 'id' | 'slug' | 'title' | 'cover' | 'channel'>;
  subtotal: Money; discount?: Money; total: Money; expiresAt: ISODate;
}
interface PaymentIntent {
  id: ID; checkoutId: ID; method: 'pix' | 'card';
  status: 'requires_action' | 'processing' | 'succeeded' | 'failed' | 'expired' | 'canceled';
  pix?: { qrCodeBase64: string; copyPaste: string; expiresAt: ISODate };
  card?: { brand: string; last4: string; installments: number; threeDsUrl?: string };
  failure?: { code: 'card_declined' | 'insufficient_funds' | 'expired' | 'fraud_suspected' | 'unknown'; message: string };
}
interface Purchase {
  id: ID; checkoutId: ID; createdAt: ISODate; status: 'paid' | 'refunded' | 'chargeback' | 'pending';
  total: Money; method: 'pix' | 'card'; offer: Offer; novela: Pick<NovelaSummary, 'id' | 'slug' | 'title' | 'cover'>;
  receiptUrl?: string;
}
interface Entitlement { id: ID; scope: 'episode' | 'season' | 'novela'; targetId: ID; novelaId: ID; source: 'purchase' | 'free' | 'promo' | 'creator'; grantedAt: ISODate; expiresAt?: ISODate }
interface SavedCard { id: ID; brand: string; last4: string; expMonth: number; expYear: number; isDefault: boolean }

// ---------- studio: ganhos ----------
interface EarningsSummary { available: Money; pending: Money; lifetime: Money; nextReleaseAt?: ISODate; minPayout: Money; feePercent: number }
interface LedgerEntry { id: ID; type: 'sale' | 'refund' | 'fee' | 'payout' | 'adjustment'; amount: Money; description: string; novelaId?: ID; createdAt: ISODate; availableAt?: ISODate }
interface Payout {
  id: ID; amount: Money; fee: Money; net: Money; destination: Pick<PayoutAccount, 'method' | 'pixKeyMasked'>;
  status: 'requested' | 'processing' | 'paid' | 'failed' | 'canceled'; requestedAt: ISODate; paidAt?: ISODate; failureReason?: string;
}

// ---------- studio: analytics ----------
type Metric = 'views' | 'watch_time_min' | 'unique_viewers' | 'followers' | 'revenue_cents' | 'paywall_views' | 'paywall_conversions' | 'completion_rate';
interface AnalyticsSeries {
  metric: Metric; period: '7d' | '28d' | '90d' | 'custom'; granularity: 'hour' | 'day' | 'week';
  from: ISODate; to: ISODate;
  points: Array<{ t: ISODate; value: number }>;
  total: number; previousTotal?: number;            // para delta %
}
interface EpisodeRetention { episodeId: ID; code: string; title: string; views: number; completionRate: number; dropOffSec: number[] }
interface AnalyticsOverview { kpis: Record<Metric, { value: number; deltaPct?: number }>; series: AnalyticsSeries[]; topNovelas: Array<{ novela: NovelaSummary; views: number; revenue: Money }> }

// ---------- uploads ----------
interface UploadSession {
  id: ID; kind: 'video' | 'image'; purpose: 'episode_video' | 'episode_thumb' | 'novela_cover' | 'novela_poster' | 'channel_avatar' | 'channel_cover' | 'character_image' | 'user_avatar' | 'chat_image';
  strategy: 'multipart' | 'tus' | 'single';
  partSizeBytes?: number; parts?: Array<{ partNumber: number; url: string }>;  // multipart pré-assinado
  uploadUrl?: string;                                                         // tus/single
  expiresAt: ISODate;
}
interface MediaAsset { id: ID; kind: 'video' | 'image'; status: 'processing' | 'ready' | 'failed'; durationSec?: number; image?: ImageAsset; error?: string }
```


### 6.1 Adições da revisão cruzada (contratos consolidados de 03/04/05 — ver 06 §3)

Campos e tipos que os planos de tela precisam e não existiam acima. Todos **a confirmar com o backend** (06 §7); dinheiro sempre `Money` em centavos.

```ts
// Classificação e menores
type AgeRating = 'L' | '6' | '10' | '12' | '14' | '16' | '18';     // substitui a definição acima (faixa 6 incluída)
type ContentDescriptor = string;                                    // "Violência", "Linguagem imprópria"… (lista do backend)
type AgeGate = 'none' | 'warn' | 'login_required' | 'assurance_required' | 'blocked';
// NovelaSummary += { contentDescriptors: ContentDescriptor[]; logline?: string }
// Novela        += { aiDisclosure: { elements: AiElement[]; tools?: string; note?: string }; nextEpisodeAt?: ISODate;
//                    ratingSource: 'self' | 'moderation'; ratingStatus: 'active' | 'in_review'; viewer: { …; ageGate: AgeGate } }
type AiElement = 'images' | 'characters' | 'voices' | 'script' | 'music' | 'editing';
// Me += { ageBand: 'under_min' | 'minor' | '16_17' | 'adult'; accountStatus: 'active' | 'pending_guardian' | 'suspended';
//         protections: { privateByDefault: boolean; dmPolicy: DmPolicy; personalizedRecs: boolean; purchaseBlocked: PurchaseBlocked };
//         consents: { marketingEmail: boolean; personalization: boolean; updatedAt: ISODate }; unread: { notifications: number; messages: number } }
type PurchaseBlocked = null | 'age' | 'guardian_approval' | 'no_document';

// Catálogo / social
interface FollowingFeedItem { kind: 'episode' | 'announcement'; id: ID; createdAt: ISODate; channel: Pick<Channel,'id'|'handle'|'name'|'avatar'|'isVerified'>;
  episode?: EpisodeSummary & { novela: Pick<NovelaSummary,'id'|'slug'|'title'|'ageRating'> }; text?: string; media?: ImageAsset; isNew: boolean }
// Character += { role?: string; traits: string[]; gallery: ImageAsset[]; appearsInEpisodes: number }
// Channel   += { links: { label: string; url: string }[]; joinedAt: ISODate; banner?: ImageAsset }
// Comment   : status += 'pending'; += { hasSpoiler: boolean; mentions: string[] }
// Conversation += { canReply: boolean }
// NotificationType += 'trailer_published' | 'reminder' | 'message_request' | 'refund_updated' | 'report_update'
//                   | 'moderation_decision' | 'copyright_takedown' | 'guardian_request'

// Denúncia e moderação
type ReportTargetType = 'episode' | 'novela' | 'comment' | 'user' | 'channel' | 'message';
// ReportReason += 'child_safety' | 'self_harm' | 'impersonation_deepfake' | 'ai_unlabeled' | 'wrong_rating' | 'spoiler'
// Report += { protocol: string; status: 'received' | 'in_review' | 'actioned' | 'dismissed' }
interface ModerationDecision { id: ID; target: { type: ReportTargetType | 'account'; id: ID; preview?: string };
  action: 'removed' | 'age_restricted' | 'hidden' | 'monetization_suspended' | 'account_suspended';
  rule: { code: string; title: string; url: string }; method: 'automated' | 'human'; createdAt: ISODate; appealDeadline?: ISODate; appeal?: Appeal }
interface Appeal { id: ID; protocol: string; status: 'submitted' | 'in_review' | 'upheld' | 'reversed'; createdAt: ISODate }
interface ModerationCase { id: ID; kind: 'report' | 'copyright' | 'rating' | 'automated'; decisionId: ID; copyrightNoticeId?: ID;
  target: ModerationDecision['target']; action: ModerationDecision['action']; status: 'open' | 'appealed' | 'reversed' | 'upheld'; deadline?: ISODate }

// Pagamentos
// Offer += { episodeRange?: { from: number; to: number }; episodeCount: number; alreadyOwnedCount?: number }
interface OffersEnvelope { offers: Offer[]; defaultOfferId: ID; headline?: string; heroUrl?: string; pendingCheckoutId?: ID;
  purchaseBlocked: PurchaseBlocked; refundPolicy: { summary: string; windowDays: number } }
interface Seller { legalName: string; cnpj: string; tradeName?: string }
// Checkout += { seller: Seller; currentPaymentId?: ID; subtotal: Money; discount?: Money; total: Money }
// PaymentIntent.pix += { receiverName: string }
// Purchase += { orderNumber: string; items: { episodeId: ID; number: number; title: string }[]; seller: Seller;
//               refund: { eligible: boolean; deadline?: ISODate; reason?: string; status?: 'requested' | 'processing' | 'refunded' | 'denied' } }

// Studio
// CreatorProfile: onboardingStep: 1 | 2 | 3 | 'done'; += { kycStatus: 'not_started' | 'pending' | 'approved' | 'rejected' }
// EpisodeStatus += 'uploading' | 'in_review' | 'rejected' | 'removed' | 'age_restricted'
// StudioEpisode += { position: number; isTeaser: boolean; moderation?: { decisionId: ID; reason: string } }
interface SeasonMonetization { seasonId: ID; enabled: boolean; freeEpisodes: number; pricePerEpisode: Money; seasonPrice: Money | null }
interface PricingRules { freeEpisodes: { min: number; max: number; default: number }; price: { min: Money; max: Money };
  suggestedPrices: Money[]; feePercent: number }
// EarningsSummary += { held: Money; holdDays: number; holdReason: string; payoutFee: Money; payoutMethod: 'pix' | 'bank' }
// LedgerEntry += { breakdown?: { gross: Money; fee: Money; net: Money } }
// Payout += { e2eId?: string; paidAt?: ISODate }
```

---

## 7. Endpoints REST previstos

Base: `/v1`. Autenticação Bearer (via BFF). Listas paginadas por cursor (`?cursor&limit`) retornam `Page<T>`. **Todos** estão implementados no MSW antes do backend existir.

### 7.1 Auth
| Método | Caminho | Request | Response |
|---|---|---|---|
| POST | `/auth/register` | `{email, password, displayName, username?, acceptTerms: true, birthDate?}` | `{tokens, user: Me}` |
| POST | `/auth/login` | `{email, password}` | `{tokens, user: Me}` |
| POST | `/auth/social` | `{provider: 'google'\|'apple', idToken}` | `{tokens, user: Me, isNew}` |
| POST | `/auth/refresh` | `{refreshToken}` | `{tokens}` |
| POST | `/auth/logout` | `{refreshToken}` | 204 |
| POST | `/auth/password/forgot` | `{email}` | 204 (sempre, anti-enumeração) |
| POST | `/auth/password/reset` | `{token, newPassword}` | 204 |
| GET | `/auth/password/reset/validate?token=` | — | `{valid, email?}` |
| POST | `/auth/email/verify` | `{token}` | 204 |
| POST | `/auth/email/resend` | — | 204 |
| GET | `/auth/sessions` | — | `Session[]` |
| DELETE | `/auth/sessions/:id` | — | 204 |
| GET | `/auth/username-available?u=` | — | `{available, suggestions[]}` |

`tokens = {accessToken, refreshToken, expiresIn}` — consumido só pelo BFF.

### 7.2 Users / Me / Settings
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/me` | — | `Me` |
| PATCH | `/me` | `{displayName?, username?, bio?, avatarAssetId?}` | `Me` |
| PATCH | `/me/email` | `{newEmail, password}` | 204 (envia verificação) |
| PATCH | `/me/password` | `{currentPassword, newPassword}` | 204 |
| PATCH | `/me/preferences` | `Partial<UserPreferences>` | `UserPreferences` |
| PATCH | `/me/privacy` | `{isPrivate?, dmPolicy?}` | `Me` |
| PUT | `/me/genres` | `{genreIds: ID[]}` | `Me` |
| DELETE | `/me` | `{password, confirmation: 'EXCLUIR'}` | 202 |
| GET | `/me/blocks` | — | `Page<User>` |
| POST / DELETE | `/users/:id/block` | — | 204 |
| GET | `/users/:username` | — | `User & {viewer?: {isFollowing, isBlocked}}` |
| GET | `/users/:username/activity` | — | `Page<…>` (público se não privado) |
| POST | `/me/push-subscriptions` | `PushSubscriptionJSON` | 201 |
| DELETE | `/me/push-subscriptions/:id` | — | 204 |

### 7.3 Catálogo: novelas, temporadas, episódios, personagens, canais, gêneros, home
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/genres` | — | `Genre[]` |
| GET | `/home?genre=` | — | `{hero: NovelaSummary[], rails: Array<{id, title, kind: 'continue'\|'trending'\|'genre'\|'new'\|'editorial', items: NovelaSummary[] \| ContinueWatching[]}>}` |
| GET | `/rails/:railId?cursor` | — | `Page<NovelaSummary>` (ver mais) |
| GET | `/discover` | — | `{trendingSearches: string[], categories: Array<Genre & {cover}>, featured: NovelaSummary[]}` |
| GET | `/categories/:slug/novelas?sort=popular\|recent&cursor` | — | `Page<NovelaSummary>` + header da categoria |
| GET | `/novelas/:slug` | — | `Novela` (com `viewer` se logado) |
| GET | `/novelas/:id/seasons/:seasonId/episodes?cursor` | — | `Page<EpisodeSummary>` |
| GET | `/novelas/:id/related?cursor` | — | `Page<NovelaSummary>` |
| GET | `/episodes/:id` ou `/novelas/:slug/episodes/:code` | — | `Episode` (sem `playback` se bloqueado) |
| GET | `/characters/:slug` | — | `Character & {novelas: NovelaSummary[]}` |
| GET | `/channels/:handle` | — | `Channel` |
| GET | `/channels/:handle/novelas?cursor` | — | `Page<NovelaSummary>` |

### 7.4 Playback / progresso
| Método | Caminho | Request | Response |
|---|---|---|---|
| POST | `/episodes/:id/playback` | `{deviceId}` | `PlaybackInfo` (402 se bloqueado → `{offers: Offer[]}`) |
| PUT | `/episodes/:id/progress` | `{positionSec, durationSec, completed}` | 204 (throttle 10 s + `sendBeacon` ao sair) |
| POST | `/episodes/:id/views` | `{sessionId, watchedSec}` | 204 (conta view após X s — regra do backend) |
| GET | `/me/continue-watching?cursor` | — | `Page<ContinueWatching>` |
| DELETE | `/me/continue-watching/:novelaId` | — | 204 |

### 7.5 Busca
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/search?q=&type=all\|novelas\|channels\|characters&genre=&cursor` | — | `{novelas: Page<NovelaSummary>, channels: Page<Channel>, characters: Page<Character>}` (type=all retorna top N de cada) |
| GET | `/search/suggest?q=` | — | `{suggestions: Array<{text, type, href}>}` |
| GET | `/search/trending` | — | `string[]` |
| GET / DELETE | `/me/search-history` | — | `string[]` / 204 |

### 7.6 Follows / Likes / Listas
| Método | Caminho | Request | Response |
|---|---|---|---|
| POST / DELETE | `/channels/:id/follow` | — | `{isFollowing, followers}` |
| POST / DELETE | `/novelas/:id/follow` | — | `{isFollowing, followers}` (avisos de novos episódios) |
| POST / DELETE | `/users/:id/follow` | — | `{status: 'following'\|'requested'\|'none'}` |
| GET | `/me/following?type=channels\|novelas\|users&cursor` | — | `Page<…>` |
| GET | `/me/following/feed?cursor` | — | `Page<{episode: EpisodeSummary, novela: NovelaSummary}>` (novos episódios) |
| GET | `/users/:id/followers?cursor` | — | `Page<User>` |
| POST / DELETE | `/episodes/:id/like` | — | `{liked, likes}` |
| POST / DELETE | `/me/list/:novelaId` | — | `{isSaved}` |
| GET | `/me/list?cursor` | — | `Page<NovelaSummary & {savedAt}>` |

### 7.7 Comentários
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/episodes/:id/comments?sort=top\|recent&cursor` | — | `Page<Comment>` (fixados primeiro) |
| GET | `/comments/:id/replies?cursor` | — | `Page<Comment>` |
| POST | `/episodes/:id/comments` | `{body, parentId?, timestampSec?, clientId}` | `Comment` |
| PATCH | `/comments/:id` | `{body}` | `Comment` |
| DELETE | `/comments/:id` | — | 204 |
| POST / DELETE | `/comments/:id/like` | — | `{liked, likeCount}` |
| POST | `/comments/:id/pin` · `/comments/:id/hide` (criador) | — | `Comment` |

### 7.8 Chat
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/conversations?state=active\|request&cursor` | — | `Page<Conversation>` |
| POST | `/conversations` | `{participantId \| channelHandle}` | `Conversation` (idempotente: retorna a existente) |
| GET | `/conversations/:id` | — | `Conversation` |
| GET | `/conversations/:id/messages?before=&limit` | — | `Page<Message>` (ordem desc, cursor = before) |
| POST | `/conversations/:id/messages` | `{clientId, body?, attachment?: {type, id}}` | `Message` |
| POST | `/conversations/:id/read` | `{lastMessageId}` | 204 |
| POST | `/conversations/:id/accept` · `/decline` | — | `Conversation` |
| PATCH | `/conversations/:id` | `{muted}` | `Conversation` |
| DELETE | `/conversations/:id` | — | 204 (só para mim) |
| GET | `/realtime/ticket` | — | `{ticket, url, expiresIn}` (autentica o WebSocket) |

### 7.9 Notificações
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/notifications?group=all\|novelas\|interacoes&cursor` | — | `Page<Notification>` |
| GET | `/notifications/unread-count` | — | `{notifications, messages}` |
| POST | `/notifications/read` | `{ids?: ID[], all?: true}` | 204 |

### 7.10 Denúncias
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/reports/reasons?targetType=` | — | `Array<{code: ReportReason, label}>` |
| POST | `/reports` | `ReportInput` | `Report` (201) |

### 7.11 Pagamentos / compras / entitlements
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/novelas/:id/offers?episodeId=` | — | `Offer[]` (paywall) |
| POST | `/checkouts` | `{offerId}` + `Idempotency-Key` | `Checkout` |
| GET | `/checkouts/:id` | — | `Checkout` |
| POST | `/checkouts/:id/payments` | `{method: 'pix'}` ou `{method: 'card', cardToken \| savedCardId, installments, saveCard}` + `Idempotency-Key` | `PaymentIntent` |
| GET | `/payments/:id` | — | `PaymentIntent` (polling / realtime `payment.updated`) |
| POST | `/payments/:id/cancel` | — | `PaymentIntent` |
| GET | `/me/purchases?status=&cursor` | — | `Page<Purchase>` |
| GET | `/me/purchases/:id` | — | `Purchase` |
| GET | `/me/entitlements?novelaId=` | — | `Entitlement[]` |
| GET | `/me/cards` | — | `SavedCard[]` |
| DELETE | `/me/cards/:id` · POST `/me/cards/:id/default` | — | 204 |
| POST | `/payments/card-token-config` | — | `{provider, publicKey, ...}` (configuração do SDK do PSP) |

### 7.12 Creator / Studio
| Método | Caminho | Request | Response |
|---|---|---|---|
| POST | `/creator/onboarding` | `{name, handle, categoryId, about, avatarAssetId?, coverAssetId?}` (etapa 1) | `CreatorProfile` |
| POST | `/creator/onboarding/rights` | `{termsVersion, acceptedRights: true, acceptedAiPolicy: true}` | `CreatorProfile` |
| PUT | `/creator/payout-account` | `PayoutAccountInput` | `PayoutAccount` |
| GET | `/creator/me` | — | `CreatorProfile & {channel: Channel}` |
| PATCH | `/creator/channel` | `Partial<ChannelInput>` | `Channel` |
| GET | `/creator/dashboard` | — | `{kpis, recentEpisodes: StudioEpisode[], drafts, alerts[]}` |
| GET | `/creator/novelas?status=&cursor` | — | `Page<NovelaSummary & {status: NovelaStatus}>` |
| POST | `/creator/novelas` | `{title, genreId, ageRating, language, synopsis, aiGenerated, format, coverAssetId?, posterAssetId?, status: 'draft'\|'published', rightsDeclared: true}` | `Novela` |
| GET | `/creator/novelas/:id` | — | `Novela & {status}` |
| PATCH | `/creator/novelas/:id` | parcial | `Novela` |
| POST | `/creator/novelas/:id/publish` · `/archive` | — | `Novela` |
| DELETE | `/creator/novelas/:id` | — | 204 (só rascunho) |
| POST | `/creator/novelas/:id/seasons` | `{title?}` | `SeasonSummary` |
| PATCH / DELETE | `/creator/seasons/:id` | `{title?, price?}` | `SeasonSummary` / 204 |
| GET | `/creator/seasons/:id/episodes` | — | `StudioEpisode[]` (lista completa, ordenada) |
| PUT | `/creator/seasons/:id/episodes/order` | `{episodeIds: ID[]}` | `StudioEpisode[]` |
| POST | `/creator/seasons/:id/episodes` | `{title, description?, videoAssetId, thumbnailAssetId?, access, price?, isTeaser, publish: {mode: 'now'\|'schedule'\|'draft', at?}}` | `StudioEpisode` |
| GET / PATCH / DELETE | `/creator/episodes/:id` | parcial | `StudioEpisode` |
| POST | `/creator/episodes/:id/publish` · `/unpublish` · `/schedule {at}` | — | `StudioEpisode` |
| GET/POST | `/creator/novelas/:id/characters` | `{name, imageAssetId, shortBio, bio?}` | `Character[]` / `Character` |
| PATCH / DELETE | `/creator/characters/:id` | parcial | `Character` / 204 |
| PUT | `/creator/novelas/:id/monetization` | `{freeEpisodes, pricePerEpisode?, seasonPrices}` | `Novela['monetization']` |
| GET | `/creator/pricing-rules` | — | `{minPrice, maxPrice, feePercent, suggestedPrices}` |
| GET | `/creator/comments?status=&novelaId=&cursor` | — | `Page<Comment & {episode}>` |

### 7.13 Uploads
| Método | Caminho | Request | Response |
|---|---|---|---|
| POST | `/uploads` | `{purpose, fileName, mimeType, sizeBytes, checksumSha256?}` | `UploadSession` |
| POST | `/uploads/:id/parts` | `{partNumbers: number[]}` | `{parts: [{partNumber, url}]}` (renovar URLs expiradas p/ retomada) |
| GET | `/uploads/:id` | — | `{uploadedParts: number[], status}` (retomada) |
| POST | `/uploads/:id/complete` | `{parts: [{partNumber, etag}]}` | `MediaAsset` (status `processing` p/ vídeo) |
| DELETE | `/uploads/:id` | — | 204 (abort) |
| GET | `/media/:assetId` | — | `MediaAsset` (polling/realtime `media.updated`) |

### 7.14 Analytics (Studio)
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/creator/analytics/overview?period=` | — | `AnalyticsOverview` |
| GET | `/creator/analytics/series?metric=&period=&novelaId=&granularity=` | — | `AnalyticsSeries` |
| GET | `/creator/analytics/novelas/:id/retention?seasonId=` | — | `EpisodeRetention[]` |
| GET | `/creator/analytics/novelas/:id/funnel?period=` | — | `{paywallViews, checkouts, purchases, conversionRate}` |
| GET | `/creator/analytics/audience?period=` | — | `{ageBuckets, regions, devices}` |

### 7.15 Ganhos / saques
| Método | Caminho | Request | Response |
|---|---|---|---|
| GET | `/creator/earnings` | — | `EarningsSummary` |
| GET | `/creator/ledger?type=&cursor` | — | `Page<LedgerEntry>` |
| GET | `/creator/payouts?cursor` | — | `Page<Payout>` |
| POST | `/creator/payouts` | `{amountCents}` + `Idempotency-Key` | `Payout` |
| GET | `/creator/payouts/:id` | — | `Payout` |

### 7.16 Ajuda / conteúdo / sistema
| Método | Caminho | Response |
|---|---|---|
| GET | `/help/articles?q=&category=` | `Page<{slug, title, excerpt}>` |
| GET | `/help/articles/:slug` | `{title, bodyMarkdown}` |
| POST | `/help/contact` | `{subject, message, attachmentAssetId?}` → 201 |
| GET | `/legal/:doc` (`terms`, `privacy`, `creator-terms`) | `{version, html, updatedAt}` |
| GET | `/config` | `{featureFlags, minAppVersion, maintenance?}` |
| POST | `/events` (analytics de produto, batch) | 202 |


### 7.17 Adições da revisão cruzada (endpoints pedidos pelos planos 03/04/05 — a confirmar, 06 §7)
| Área | Método e caminho | Uso (tela) |
|---|---|---|
| Consentimento | `POST /consents` · `GET`/`PATCH /me/consents` · `GET /legal/cookies` | ESP-22, SOC-42 |
| Idade / menores | `GET /config` += `signup {minAge, guardianFlowEnabled, guardianMinAge}`, `creator {minAge}`, `ageAssurance` · `POST /me/guardian-invite` · `GET /me/guardian-link` · `POST`/`GET /me/age-assurance/sessions[/:id]` · `POST /novelas/:id/age-ack` | ESP-23/24 |
| Supervisão (flag) | `GET`/`POST /guardian/invites/:token[/accept\|decline]` · `GET /guardian/children` · `PATCH /guardian/children/:id/controls` · `DELETE /guardian/children/:id` · `GET /guardian/purchase-requests` · `POST /guardian/purchase-requests[/:id/approve\|decline]` | SOC-44, SOC-14 |
| LGPD | `POST`/`GET /me/data-export` · `GET /me/deletion-eligibility` · `GET /legal/dpo` · `GET /legal/company` | SOC-38/42/45 |
| Denúncias | `GET /reports/lookup?protocol=&email=` · `GET /reports/resolve-target?url=` · `GET /me/reports[/:id]` (POST `/reports` aceita anônimo e devolve `protocol`) | SOC-07..11, 40, 43 |
| Moderação | `GET /moderation/decisions/:id` · `POST /moderation/decisions/:id/appeals` | SOC-46, STU-17, STU-29 |
| Direitos autorais | `POST /copyright/notices` · `POST /copyright/notices/:id/counter-notices` | SOC-41, STU-30 |
| Classificação | `GET /rating/questionnaire` · `POST /rating/compute` · `PUT /creator/novelas/:id/rating` | STU-29 |
| Studio — conta | `GET /creator/account-status` · `GET /creator/cases[/:id]` · `POST /creator/payout-account/pix-lookup` · `POST /creator/kyc/session` · `GET /creator/kyc/status` · `POST /creator/onboarding/skip-payouts` · `GET`/`PATCH /creator/settings` · `POST /creator/channel/deactivate` · `POST`/`GET`/`DELETE /creator/blocks` | STU-03/26/27/30 |
| Studio — conteúdo | `POST /creator/novelas/:id/unarchive` · `GET /creator/seasons/:id/next-number` · `GET`/`PUT /creator/seasons/:id/monetization` (por temporada; substitui o PUT por novela) · `POST /creator/episodes/:id/replace-video\|resubmit\|unschedule\|republish` · `GET /creator/episodes/:id/timeline` · `GET /languages` · `GET /channels/suggested?genreIds=` | STU-07..17, ESP-08 |
| Studio — analytics | `GET /creator/analytics/traffic` · `GET /creator/analytics/novelas` · `GET /creator/analytics/novelas/:id/overview\|funnel` · `GET /creator/analytics/episodes/:id` | STU-18..20 |
| Studio — ganhos | `GET /creator/payouts/:id` · `GET /creator/payouts/:id/receipt` · `GET /creator/ledger/statement[/export]` | STU-21..23 |
| Pagamentos | `POST /checkouts/:id/coupon` (flag) · `GET /checkouts/:id/installments` · `POST /payments/:id/confirm-3ds` · `POST /me/cards` · `GET /me/purchases/:id/receipt` · `POST /me/purchases/:id/receipt/email` · `POST /me/purchases/:id/refund` · `GET /plans` · `GET`/`POST`/`PATCH /me/subscription` (flag `premium`) | SOC-14..24, SOC-39 |
| Social / conta | `DELETE /messages/:id` · `GET /users/search?context=dm` · `POST`/`DELETE /me/identities/:provider` · `DELETE /auth/sessions?others=true` · `POST /novelas/:id/mute` · `POST /episodes/:id/hide` · `DELETE /notifications/:id` · `DELETE /me/push-subscriptions/:id` · `GET /me/history` · `DELETE /me/history[/:episodeId]` · `POST /me/following/feed/seen` · `GET /users/:username/list` · `GET /share/card` | SOC-01..38, ESP-17..21 |
| Ajuda | `POST /help/contact` → `{ticketId, protocol}` (anônimo permitido) · `GET /help/contact-options` · `GET /me/support/tickets` | SOC-35 |

---

## 8. Mocks (MSW + seeds)

### 8.1 Boot
- **Browser**: `providers.tsx` → se `NEXT_PUBLIC_API_MOCKS==='true'`, `await import('@/mocks/browser')` e `worker.start({ onUnhandledRequest: 'warn', serviceWorker: { url: '/mockServiceWorker.js' } })` **antes** de renderizar filhos que fazem query (gate `<MockGate>` com splash). Import dinâmico → zero bytes de mock em produção (tree-shaken por `if (process.env.NEXT_PUBLIC_API_MOCKS)` constante).
- **Servidor** (RSC/BFF): `instrumentation.ts#register()` → `if (runtime==='nodejs' && mocks) (await import('@/mocks/node')).server.listen()`.
- Com mocks, `NEXT_PUBLIC_API_BASE` continua `/api/proxy`; os handlers casam por caminho relativo (`*/v1/novelas/:slug`), então interceptam tanto o fetch do browser para o proxy quanto o fetch do servidor para `API_URL`. O BFF de auth também é mockado (cookies falsos assinados) para exercitar guardas reais.
- O worker do MSW e o service worker do PWA não coexistem: com mocks ligados o SW do PWA é desativado (`disable: mocks` no Serwist).

### 8.2 Banco em memória e seeds
`src/mocks/db/` mantém `Map`s por entidade, factories com `faker.seed(42)` e persistência opcional em `sessionStorage` (mutações sobrevivem a reload em dev). Seeds fixos em `src/mocks/seeds/`:

| Seed | Conteúdo |
|---|---|
| Canal **Universo da Feira** (`@universodafeira`, verificado, categoria Humor) | dono: usuário criador `ze.criador@trama.test` |
| Novela **Confusão na Feira** (`confusao-na-feira`) | Comédia/Microdrama, "Série em andamento", IA, 12 anos. T1 com 10 eps (Ep.01 "A feira abriu", 02 "A cliente misteriosa", 03 "O preço da discórdia", 04 "A invasão do fiscal", …, 08 "O troco errado", 09 "O cliente voltou" agendado, 10 "O sumiço da balança" rascunho). 3 primeiros grátis; ep R$ 2,90; temporada R$ 14,90. Personagens: Zé Limão, Dona Tomate. |
| Novela **A Família Caju** (`a-familia-caju`) | Drama familiar, concluída, 2 temporadas — para testar seletor de temporada e "Relacionados" |
| Novela **Bar do Zé Pomba** (`bar-do-ze-pomba`) | Humor, canal secundário (avatar Zé Pomba do modelo 15), episódios todos grátis |
| Novela **Drama no Mercadinho** (`drama-no-mercadinho`) | Rascunho no Studio (modelo 15), protagonista Abacate, sinopse do modelo |
| Usuários | `espectador@trama.test` (com progresso, lista com 2 itens, 1 compra), `novo@trama.test` (sem gêneros, lista vazia), `criador-novo@trama.test` (onboarding etapa 2) |
| Conversa | espectador ↔ Universo da Feira com as mensagens do modelo 11 (teaser Ep.09 00:15) |
| Notificações | ~15 distribuídas Hoje/Ontem/semana, tipos novelas/interações |
| Analytics | séries de 90 dias geradas com tendência + ruído determinístico; views do modelo 16 (124,5 mil, 98,2 mil, 76,9 mil) |
| Ganhos | saldo disponível R$ 1.284,50, pendente R$ 312,40, 3 saques |

Mídia: capas/thumbs em `public/seed-media/` (geradas a partir dos modelos) e 1–2 streams HLS curtos de exemplo (vídeo de teste livre) para o player.

### 8.3 Comportamentos simulados
- Latência realista: `delay()` 150–600 ms (cenário `lento`: 2–4 s).
- Erros por cenário (`NEXT_PUBLIC_MOCK_SCENARIO`) **e** por override em runtime: `?__mock=erro` ou painel de dev (`<MockDevtools>` flutuante só em dev) para alternar cenário, usuário logado, forçar 500/401/402/offline.
- Pagamento Pix: `PaymentIntent` nasce `requires_action`; após 8 s (ou botão "simular pagamento" no devtools) vira `succeeded`, cria `Purchase` + `Entitlement` e emite `payment.updated` no realtime mock. Cartão final `0002` → recusado; `3DS` → `threeDsUrl` mock.
- Upload: handlers aceitam PUT nas URLs "pré-assinadas" (`/__mock-upload/:id/:part`) com progresso real (ReadableStream), e o `MediaAsset` passa `processing → ready` em 5 s.
- Agendamento: episódio agendado vira `published` quando `Date.now() >= scheduledFor` (checado nas leituras).

### 8.4 Trocar para o backend real
1. `NEXT_PUBLIC_API_MOCKS=false`, `API_URL=https://api…/v1` (e `NEXT_PUBLIC_REALTIME_URL`).
2. Rodar a suíte de **testes de contrato**: `pnpm test:contract` executa os schemas Zod contra respostas reais de um ambiente de staging (lista de requests canônicos em `tests/contract/*.ts`). Divergências quebram o CI.
3. Remover handlers por domínio progressivamente: MSW suporta `passthrough()` por rota — flag `NEXT_PUBLIC_MOCK_DOMAINS=chat,payments` permite **modo híbrido** (domínios ainda não prontos continuam mockados).
4. Ideal: backend publica **OpenAPI**; geramos tipos com `openapi-typescript` e comparamos com nossos Zod (`pnpm contracts:diff`). Se o backend adotar OpenAPI como fonte, migramos para Zod gerado (`orval`/`openapi-zod-client`) mantendo a mesma API pública de `lib/api/endpoints`.

---

## 9. TanStack Query + Zustand

### 9.1 Configuração do QueryClient
- `staleTime` padrão 30 s; catálogo público 5 min; `me` 60 s; notificações/inbox 0 (atualizados por realtime).
- `gcTime` 10 min; `retry` gerenciado pelo `apiFetch` (Query `retry: false` exceto queries marcadas).
- `refetchOnWindowFocus` só para `me`, `unread-count`, `conversations`, `payment`.
- Erros globais: `QueryCache.onError` → Sentry (exceto 4xx esperados); `MutationCache.onError` → toast padrão se a mutation não tratar.
- Persistência: `@tanstack/query-sync-storage-persister` (IndexedDB via `idb-keyval`) **apenas** para `home`, `me/list`, `continue-watching`, `novela` visitadas → leitura offline (§12.1).

### 9.2 Fábrica de chaves (`lib/api/query-keys.ts`)

```ts
export const qk = {
  me:            () => ['me'] as const,
  genres:        () => ['genres'] as const,
  home:          (genre?: string) => ['home', { genre }] as const,
  rail:          (id: string) => ['rail', id] as const,
  discover:      () => ['discover'] as const,
  category:      (slug: string, sort: string) => ['category', slug, { sort }] as const,
  novela:        (slug: string) => ['novela', slug] as const,
  episodes:      (novelaId: string, seasonId: string) => ['novela', novelaId, 'season', seasonId, 'episodes'] as const,
  related:       (novelaId: string) => ['novela', novelaId, 'related'] as const,
  episode:       (code: string, slug: string) => ['episode', slug, code] as const,
  playback:      (episodeId: string) => ['playback', episodeId] as const,
  offers:        (novelaId: string, episodeId?: string) => ['offers', novelaId, { episodeId }] as const,
  character:     (slug: string) => ['character', slug] as const,
  channel:       (handle: string) => ['channel', handle] as const,
  channelNovelas:(handle: string) => ['channel', handle, 'novelas'] as const,
  user:          (username: string) => ['user', username] as const,
  search:        (q: string, type: string, genre?: string) => ['search', { q, type, genre }] as const,
  suggest:       (q: string) => ['search', 'suggest', q] as const,
  following:     (type: string) => ['me', 'following', type] as const,
  followingFeed: () => ['me', 'following', 'feed'] as const,
  myList:        () => ['me', 'list'] as const,
  continue:      () => ['me', 'continue-watching'] as const,
  comments:      (episodeId: string, sort: string) => ['comments', episodeId, { sort }] as const,
  replies:       (commentId: string) => ['comments', 'replies', commentId] as const,
  conversations: (state: string) => ['conversations', { state }] as const,
  conversation:  (id: string) => ['conversation', id] as const,
  messages:      (id: string) => ['conversation', id, 'messages'] as const,
  notifications: (group: string) => ['notifications', { group }] as const,
  unread:        () => ['unread'] as const,
  checkout:      (id: string) => ['checkout', id] as const,
  payment:       (id: string) => ['payment', id] as const,
  purchases:     (status?: string) => ['me', 'purchases', { status }] as const,
  purchase:      (id: string) => ['me', 'purchases', id] as const,
  entitlements:  (novelaId: string) => ['me', 'entitlements', novelaId] as const,
  cards:         () => ['me', 'cards'] as const,
  studio: {
    me:          () => ['studio', 'me'] as const,
    dashboard:   () => ['studio', 'dashboard'] as const,
    novelas:     (status?: string) => ['studio', 'novelas', { status }] as const,
    novela:      (id: string) => ['studio', 'novela', id] as const,
    episodes:    (seasonId: string) => ['studio', 'season', seasonId, 'episodes'] as const,
    episode:     (id: string) => ['studio', 'episode', id] as const,
    characters:  (novelaId: string) => ['studio', 'novela', novelaId, 'characters'] as const,
    analytics:   (scope: string, params: object) => ['studio', 'analytics', scope, params] as const,
    earnings:    () => ['studio', 'earnings'] as const,
    ledger:      (type?: string) => ['studio', 'ledger', { type }] as const,
    payouts:     () => ['studio', 'payouts'] as const,
    comments:    (params: object) => ['studio', 'comments', params] as const,
    media:       (assetId: string) => ['studio', 'media', assetId] as const,
  },
};
```

### 9.3 Paginação infinita
`useInfiniteQuery` com `initialPageParam: null`, `getNextPageParam: (p) => p.nextCursor`. Listas: episódios, related, categoria, busca, seguindo, minha lista, comentários, respostas, conversas, mensagens (invertida: `before` cursor, scroll para cima), notificações, compras, Studio (novelas, comentários, ledger, payouts). Componente `<InfiniteList>` com `IntersectionObserver` (sentinela) + virtualização (`@tanstack/react-virtual`) em listas > 100 itens (mensagens, comentários, notificações). `maxPages: 10` em feeds longos para limitar memória.

### 9.4 Mutations, invalidações e otimismo

| Mutation | Otimista? | Atualiza cache | Invalida |
|---|---|---|---|
| Curtir/descurtir episódio | Sim | `episode`, item em `episodes` (`viewer.liked`, `stats.likes ±1`) | — |
| Curtir comentário | Sim | item em `comments` / `replies` | — |
| Seguir/deixar canal | Sim | `channel.viewer.isFollowing`, `stats.followers ±1`; `novela.channel` | `following('channels')`, `followingFeed` |
| Seguir novela | Sim | `novela.viewer.isFollowing` | `following('novelas')`, `followingFeed` |
| Salvar na Minha lista | Sim | `novela.viewer.isSaved`; insere/remove em `myList` (primeira página) | — (settled: `myList`) |
| Comentar | Sim (item `pending` com `clientId`) | prepend em `comments` page 0; `episode.stats.comments+1` | settled: nada (substitui pelo retorno) |
| Excluir comentário | Sim | remove do cache | — |
| Enviar mensagem | Sim (`status:'sending'`) | append em `messages`; `conversations` (lastMessage, reordena) | — (realtime confirma) |
| Marcar notificações lidas | Sim | `readAt` local; `unread` → 0 | — |
| Atualizar perfil/preferências | Não (form) | `setQueryData(me)` | `user(username)` |
| Pagar (Pix/Cartão) | Não | `payment` | ao `succeeded`: `entitlements(novelaId)`, `novela(slug)`, `episodes`, `playback`, `purchases`, `continue` |
| Criar/editar novela (Studio) | Não | `studio.novela` | `studio.novelas`, `studio.dashboard`, `novela(slug)` (+ webhook revalidate tag pública) |
| Reordenar episódios | Sim (dnd) | `studio.episodes(seasonId)` nova ordem | rollback em erro + toast |
| Publicar/agendar/despublicar episódio | Não | `studio.episode` | `studio.episodes`, `studio.dashboard`, `episodes` públicos |
| Saque | Não | — | `studio.earnings`, `studio.payouts`, `studio.ledger` |

Padrão otimista: `onMutate` (cancelQueries + snapshot + setQueryData) → `onError` (rollback + toast) → `onSettled` (invalidate seletivo). Helper `optimisticToggle({ keys, patch })` para os toggles. Toggles usam **debounce/último-vence** (`mutationKey` + `scope: { id }` do TanStack v5 para serializar cliques repetidos no mesmo recurso).

### 9.5 Stores Zustand (estado de UI, não de servidor)

| Store | Estado | Persistência |
|---|---|---|
| `sessionStore` | `status: 'unknown'\|'anon'\|'authenticated'\|'expired'`, `userId`, `roles`, `creatorStatus`, `pendingIntent` (ação a executar após login) | não (fonte: `/me`); `pendingIntent` em `sessionStorage` |
| `playerStore` | `currentEpisodeId`, `queue` (ids próximos), `isPlaying`, `muted` (padrão true até 1ª interação), `volume`, `rate`, `captions`, `quality`, `positionSec`, `bufferedSec`, `isFullscreen`, `overlayVisible`, `miniPlayer` (futuro) | `muted`, `volume`, `rate`, `captions` em `localStorage` |
| `paywallStore` | `open`, `novelaId`, `episodeId`, `selectedOfferId`, `source: 'player_end'\|'locked_tap'\|'novela_page'` | não |
| `uploadStore` | `uploads: Record<localId, {file meta, sessionId, purpose, progress, bytesSent, speed, eta, status: 'queued'\|'uploading'\|'paused'\|'processing'\|'done'\|'error', error, partsDone[]}>` | metadados em IndexedDB (para retomada); `File` handle via OPFS quando disponível |
| `consentStore` | `choices: {analytics, personalization, marketing} \| null`, `policyVersion`; gate do loader de scripts não essenciais (ESP-22) | cookie first-party `trama_consent` |
| `uiStore` | `bottomNavHidden`, `toastQueue` (se necessário), `installPromptEvent`, `isOnline`, `lastVisitedTab` | `installDismissedAt` |

Regra: **nada de dados de servidor em Zustand**. Selectors com `useShallow`. Stores criadas por factory para testes isolados.

---

## 10. Tempo real (chat, notificações, pagamentos, mídia)

### 10.1 Interface

```ts
type RealtimeEvent =
  | { type: 'message.created'; conversationId: string; message: Message }
  | { type: 'message.status'; conversationId: string; messageId: string; status: Message['status'] }
  | { type: 'conversation.updated'; conversation: Conversation }
  | { type: 'typing'; conversationId: string; userId: string }
  | { type: 'notification.created'; notification: Notification }
  | { type: 'unread.updated'; notifications: number; messages: number }
  | { type: 'payment.updated'; payment: PaymentIntent }
  | { type: 'media.updated'; asset: MediaAsset }
  | { type: 'episode.published'; episodeId: string; novelaId: string };

interface RealtimeClient {
  connect(): Promise<void>; disconnect(): void;
  subscribe<T extends RealtimeEvent['type']>(type: T, cb: (e: Extract<RealtimeEvent, {type: T}>) => void): () => void;
  join(channel: `conversation:${string}` | `payment:${string}` | `media:${string}`): () => void;
  send(cmd: { type: 'typing'; conversationId: string } | { type: 'read'; conversationId: string; lastMessageId: string }): void;
  readonly state: 'idle' | 'connecting' | 'open' | 'reconnecting' | 'polling' | 'closed';
}
```

### 10.2 Implementações
- `WebSocketRealtime`: obtém `ticket` (`GET /realtime/ticket`) → `new WebSocket(url?ticket=)`; heartbeat ping 25 s; reconexão exponencial (1 s → 30 s, jitter); ao reconectar, **resync**: invalida `unread`, `conversations`, `messages` abertas (busca `after=lastSeenId`).
- `PollingRealtime` (fallback quando WS falha 3× seguidas, `NEXT_PUBLIC_REALTIME_URL` vazio, ou aba em background): `unread-count` a cada 30 s; conversa aberta a cada 5 s; pagamento Pix a cada 3 s; mídia em processamento a cada 5 s. Pausa com `document.hidden`.
- `MockRealtime`: EventEmitter alimentado por `mocks/realtime.ts` (ex.: criador "responde" 3 s após mensagem; notificação nova a cada 2 min em dev).
- `RealtimeProvider` escolhe a implementação, conecta só quando `authenticated`, e um `RealtimeBridge` traduz eventos para o cache do TanStack (`setQueryData` em `messages`, `conversations`, `unread`, `payment`, `studio.media`) — componentes **não** assinam o socket diretamente.
- Alternativa considerada: SSE (mais simples p/ servidor e passa pelo proxy) para eventos server→client + POST para envio. A interface acima permite trocar sem mudar features (decisão em §22).

---

## 11. Vídeo: upload, player, prefetch

### 11.1 Upload (Studio)
Fluxo `lib/upload/engine.ts` (fila com no máx. 1 vídeo + 2 imagens simultâneos):
1. Validação local: tipo (`video/mp4`, `video/quicktime`, `video/webm`), tamanho (≤ 2 GB — a confirmar), duração/proporção lidas via `<video>` metadata (alerta se não for 9:16 ou > 10 min). Imagens: JPEG/PNG/WebP ≤ 10 MB, crop no cliente (capa 2:3 e 16:9, avatar 1:1) com `canvas` → WebP.
2. `POST /uploads` → `UploadSession` (multipart pré-assinado S3/R2/GCS, partes de 8–16 MB) **ou** tus (se backend preferir).
3. Envio por partes com `XMLHttpRequest` (progresso por `upload.onprogress`; `fetch` não expõe progresso de upload de forma portável), 3 partes em paralelo, retry por parte (3× backoff), guarda `ETag`.
4. Estado persistido em IndexedDB (`sessionId`, partes concluídas). **Retomada**: ao reabrir, `GET /uploads/:id` → partes já enviadas; se o usuário re-seleciona o mesmo arquivo (match por nome+tamanho+lastModified, ou handle OPFS/File System Access quando disponível) continua dali; URLs expiradas renovadas via `POST /uploads/:id/parts`.
5. `POST /uploads/:id/complete` → `MediaAsset(processing)` → acompanha `media.updated` (realtime/polling) → `ready` (duração, thumb sugerida).
6. Formulário de episódio pode ser salvo **antes** do upload terminar (`videoAssetId` pendente); publicar só habilita com `ready`.
7. `beforeunload` avisa se há upload ativo; badge de progresso global no header do Studio; `navigator.wakeLock` durante upload em mobile (se suportado).

### 11.2 Player (`components/media/VideoPlayer` + `features/player`)
- `hls.js` carregado via `dynamic import` só na rota do player; Safari/iOS usa HLS nativo (`canPlayType('application/vnd.apple.mpegurl')`).
- Vertical 9:16 em `object-fit: cover` no mobile; no desktop, coluna central 9:16 com fundo blur da capa e comentários ao lado.
- Autoplay mudo + "toque para ativar som"; `playsInline`; Media Session API (título, capa, próximo/anterior); legendas WebVTT; seletor de qualidade (níveis do hls) e velocidade.
- Gestos: toque = play/pause + overlay; duplo toque = curtir; swipe vertical = próximo/anterior episódio; swipe horizontal desativado (evitar conflito com voltar do navegador).
- **URL assinada** de `POST /episodes/:id/playback`; renovar ao expirar (`expiresAt` − 60 s) sem interromper (`hls.loadSource` só para nova sessão; manifestos com tokens de curta duração → a confirmar com backend).
- Progresso: `PUT /progress` a cada 10 s, em pause, em `visibilitychange: hidden` e `pagehide` (`navigator.sendBeacon` via BFF).
- Fim do episódio: se `next.locked` → abre paywall (`source: 'player_end'`); senão contagem de 5 s e autoplay (preferência).
- Erros: rede → retry automático do hls + overlay "Reconectando…"; 402 → paywall; 403 geo/expirado → refetch playback; fatal → `ErrorState` com "Tentar de novo".

### 11.3 Prefetch do próximo episódio
- Ao atingir 70% do episódio atual (ou imediatamente em episódios < 90 s): prefetch de `qk.episode(next)` e `qk.playback(next)` (se desbloqueado) e criação de um `Hls` secundário com `autoStartLoad: true`, `maxBufferLength: 6` para baixar ~6 s iniciais; troca instantânea no swipe.
- Respeita `navigator.connection.saveData` e `effectiveType` (`2g/3g` → sem prefetch de mídia, só metadados) e a preferência "dados móveis".
- No feed/listas: `router.prefetch` das rotas visíveis + `queryClient.prefetchQuery(novela)` em hover/touchstart dos cards.
- Thumbnails do próximo e do anterior pré-carregadas.

---

## 12. PWA, offline, SEO

### 12.1 PWA
- `app/manifest.ts`: `name: "TRAMA"`, `short_name: "TRAMA"`, `start_url: "/?source=pwa"`, `display: "standalone"`, `orientation: "portrait"`, `background_color: "#0B0D17"`, `theme_color: "#0B0D17"`, `lang: "pt-BR"`, ícones 192/512 + maskable, `shortcuts` (Continuar assistindo → `/minha-lista`, Busca → `/busca`, Studio → `/studio`), `categories: ["entertainment","social"]`, `screenshots` para o prompt rico de instalação.
- Service worker (Serwist): precache do app shell + fontes + `/offline`; runtime cache:
  - imagens CDN → `StaleWhileRevalidate`, 300 entradas, 30 dias;
  - `GET /api/proxy/v1/(home|novelas|me/list|me/continue-watching)` → `NetworkFirst` timeout 3 s, 1 dia;
  - mutações e `/payments`, `/checkouts`, `/auth` → `NetworkOnly` (nunca cache);
  - segmentos HLS → **não** cacheados (DRM/assinatura e tamanho).
- Offline: `OfflineBanner` (escuta `online/offline`); telas com cache persistido mostram dados com aviso "Você está offline"; ações de mutação desabilitadas com tooltip; navegação sem cache → `/offline` (ilustração + "Tentar de novo" + atalho para Minha lista em cache).
- Instalação: captura `beforeinstallprompt` (Android/desktop) → banner discreto após 2º episódio assistido; iOS → instrução "Adicionar à Tela de Início" (detecta Safari iOS, não standalone).
- Atualização: SW com `skipWaiting` controlado — toast "Nova versão disponível · Atualizar".
- Web Push (fase 2): VAPID, `POST /me/push-subscriptions`, permissão pedida só após ação de valor (seguir novela: "Quer ser avisado do próximo episódio?").

### 12.2 SEO / OG
- Páginas indexáveis (RSC com `generateMetadata`): `/novela/[slug]` (+ `/sobre`), `/assistir/[slug]/[episodio]` (metadados; vídeo bloqueado não exposto), `/c/[handle]`, `/personagem/[slug]`, `/categoria/[slug]`, `/descobrir`, `/ajuda/**`, `/termos`, `/privacidade`.
- `noindex`: auth, configurações, inbox, pagamento, compras, Studio, busca com `q`, `/u/*` privados.
- Metadata: title `"{Novela} — assista na TRAMA"`, description = sinopse (155 chars), `alternates.canonical`, Open Graph `video.tv_show` / `video.episode`, Twitter `summary_large_image`.
- `opengraph-image.tsx` dinâmico (ImageResponse 1200×630): capa + título + logo TRAMA + selo "Produzida com IA".
- JSON-LD: `TVSeries` (novela, `numberOfEpisodes`, `genre`, `contentRating`, `creator` = canal), `TVEpisode` + `VideoObject` (thumbnail, duração ISO 8601, `isAccessibleForFree`), `Person`/`Organization` p/ canal, `BreadcrumbList`.
- `sitemap.ts` segmentado (`/sitemap/novelas/[n].xml`) gerado a partir de `GET /sitemap/novelas?cursor` (endpoint a combinar) com revalidação diária; `robots.ts` bloqueia `/studio`, `/api`, `/pagamento`.
- ISR com `revalidate` + `tags` (`novela:{id}`, `channel:{id}`); backend chama `POST /api/webhooks/revalidate` ao publicar/editar.
- Deep links compartilháveis com UTM preservado; `?ref=` de compartilhamento registrado em analytics.

---

## 13. i18n e formatação
- `next-intl` sem prefixo de locale na URL (pt-BR único no lançamento; locale vindo de `me.locale`/cookie). Mensagens em `src/i18n/messages/pt-BR/<dominio>.json` com ICU (plurais: "1 episódio" / "5 episódios").
- Proibido texto hardcoded em componentes (regra de lint `i18next/no-literal-string` adaptada, com allowlist para nomes próprios).
- `lib/format`: `formatBRL(cents)` → "R$ 14,90"; `formatCompact(124500)` → "124,5 mil"; `formatDuration(134)` → "02:14"; `formatRelative(date)` → "há 2 h"; `formatSchedule(date)` → "02 de fev, 19:00" (fuso do usuário); agrupamento "Hoje/Ontem/Esta semana".
- Rotas em pt-BR (decisão do produto); nomes de código/arquivos/variáveis em inglês exceto segmentos de rota.

---

## 14. Analytics de produto (eventos)

`lib/analytics/track(event, props)` tipado por union; fila com flush em lote (10 eventos ou 5 s) para `POST /events` (via BFF) usando `sendBeacon` no unload; consentimento LGPD (banner de cookies: necessário vs. analytics). Propriedades comuns: `anonymousId` (cookie), `userId`, `sessionId`, `route`, `referrer`, `utm_*`, `device`, `pwa: boolean`, `appVersion`.

| Domínio | Eventos |
|---|---|
| Aquisição/Onboarding | `onboarding_viewed {slide}`, `onboarding_skipped`, `signup_started {method}`, `signup_completed`, `login_completed`, `genres_selected {count}`, `pwa_install_prompted/accepted` |
| Descoberta | `home_rail_impression {railId, position}`, `novela_card_clicked {source, position}`, `search_performed {q_len, results}`, `search_result_clicked`, `category_viewed` |
| Consumo | `novela_viewed {novelaId, tab}`, `episode_started {episodeId, access, source}`, `episode_progress {25/50/75/95}`, `episode_completed`, `next_episode_autoplay`, `player_error {code}`, `swipe_next/prev` |
| Social | `followed {targetType}`, `unfollowed`, `saved_to_list`, `liked_episode`, `comment_posted`, `share_clicked {channel}`, `message_sent {hasAttachment}`, `report_submitted {reason}` |
| Monetização | `paywall_viewed {source, offers}`, `paywall_offer_selected {kind, price}`, `paywall_dismissed`, `checkout_started`, `payment_method_selected`, `pix_generated`, `pix_copied`, `payment_succeeded {method, amount}`, `payment_failed {code}` |
| Studio | `creator_onboarding_step_completed {step}`, `novela_created {aiGenerated}`, `episode_upload_started/completed/failed {sizeMb, durationSec}`, `episode_published {mode}`, `episodes_reordered`, `monetization_updated`, `payout_requested` |
| Técnicos | `web_vitals {name, value, route}`, `api_error {path, status, code}` |

---

## 15. Tratamento de erros (UI)

| Camada | Estratégia |
|---|---|
| Rota (RSC) | `notFound()` para 404; `error.tsx` por route group (`(app)`, `(player)`, `studio`) com `ErrorState` + `reset()`; `global-error.tsx` para falha do root layout |
| Seção | `<QueryBoundary>` = `Suspense` + `ErrorBoundary` (react-error-boundary) por seção, para que um trilho quebrado não derrube a Home; skeletons do design system |
| Mutação | toast com mensagem de `toUserMessage(err)` + ação "Tentar de novo" quando idempotente |
| Formulário | erros de campo via RHF (`fields` do 422), erro geral no topo; foco no primeiro campo inválido |
| Sessão | 401 → login modal preservando intent; nunca perder texto digitado (rascunhos de comentário/mensagem em `sessionStorage`) |
| Pagamento | estados explícitos (`processing`, `expired`, `failed`), nunca "sumir" com o usuário; idempotência evita cobrança dupla em retry |
| Offline | ver §12.1; mensagens de chat enviadas offline ficam `failed` com "Tentar de novo" |
| Observabilidade | Sentry com `requestId` do backend, release = commit SHA, sourcemaps enviados no CI e removidos do bundle público; PII filtrada (`beforeSend`) |

---

## 16. Performance

**Budgets** (verificados no CI com Lighthouse CI em perfil Moto G Power/4G e `@next/bundle-analyzer`):

| Métrica | Meta |
|---|---|
| LCP (Início, Novela) | ≤ 2,5 s p75 mobile |
| INP | ≤ 200 ms |
| CLS | ≤ 0,05 |
| JS first-load (rotas espectador) | ≤ 170 KB gzip |
| JS rota player (incl. hls.js) | ≤ 260 KB gzip |
| Studio | ≤ 300 KB gzip (recharts/dnd lazy) |
| Imagens acima da dobra | ≤ 200 KB total |

Práticas:
- RSC por padrão; `"use client"` só em folhas interativas. `dynamic()` para hls.js, recharts, dnd-kit, emoji picker, tokenizador do PSP, QR code.
- `next/image` com `remotePatterns` do CDN, `sizes` corretos, `priority` só no hero/capa LCP, `placeholder="blur"` com `blurhash`/blurDataURL do backend; formatos AVIF/WebP. Proporções fixas (2:3 pôster, 16:9 thumb, 9:16 player) → zero CLS.
- Fontes via `next/font` (self-host, `display: swap`, subset latin), no máx. 2 famílias/4 pesos.
- Streaming com `loading.tsx` + Suspense por seção; prefetch de links visíveis; `prefetchQuery` em intenção (hover/touchstart).
- Virtualização em listas longas; `content-visibility: auto` em trilhos fora da tela; imagens dos carrosséis lazy.
- Sem bibliotecas pesadas de data (Intl nativo); `lucide-react` com import por ícone.
- Monitoramento real: `useReportWebVitals` → analytics + Sentry.

---

## 17. Segurança

- **Tokens httpOnly** (§5.2), nunca em `localStorage`; refresh com rotação e detecção de reuso (backend); logout limpa cookies + cache do Query + IndexedDB persistido.
- **CSP com nonce** gerado no middleware:
  `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic' <psp-sdk>; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: <cdn>; media-src 'self' blob: <cdn-video>; connect-src 'self' <api> <realtime-wss> <sentry> <psp> <upload-bucket>; frame-src <psp-3ds> <psp-fields>; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests`.
- Demais headers: `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera=(), microphone=(), geolocation=(), payment=(self)), `Cross-Origin-Opener-Policy: same-origin`.
- **CSRF**: SameSite + header custom + checagem de Origin no BFF (§5.2).
- **Cartão**: PAN/CVV só em campos hospedados/iframe do PSP (escopo PCI SAQ-A); recebemos apenas `cardToken`.
- **Pix**: QR renderizado a partir do payload do backend; nunca gerado no cliente.
- **XSS**: conteúdo de usuário (comentários, bio, mensagens, sinopse) renderizado como texto; links autodetectados com `rel="noopener noreferrer nofollow ugc"`; markdown de ajuda sanitizado (`rehype-sanitize`).
- **Open redirect**: `next` aceita apenas paths relativos que começam com `/` e não `//`.
- **Uploads**: validação de MIME/tamanho no cliente é UX; a autoridade é o backend (URLs pré-assinadas com `Content-Type` e tamanho fixos).
- Rate limit visual (desabilitar botão + cooldown) em login, esqueci senha, comentar, enviar mensagem, denunciar.
- Dados sensíveis mascarados (CPF/CNPJ, chave Pix); nada de PII em URL ou eventos de analytics.
- Dependências: `pnpm audit` + Dependabot/Renovate; `npm provenance` não aplicável.
- Conteúdo IA: selo "Produzida com IA" sempre visível onde a novela aparece (card, página, player) — requisito de transparência.

---

## 18. Testes

| Nível | Ferramenta | Escopo | Meta |
|---|---|---|---|
| Unit | Vitest | `lib/format`, `lib/api/client` (refresh single-flight, retry, erros), schemas Zod, reducers/stores Zustand, engine de upload (partes, retomada), guards (`isSafeNext`), query-key factory | ≥ 90% em `lib/` |
| Componentes | Vitest + Testing Library + `user-event` + `msw/node` | Componentes do design system (estados), formulários (validação pt-BR), `PaywallDialog`, `EpisodeRow` (cadeado), `CommentComposer`, `MessageList` | ≥ 70% em `features/` |
| Integração | Vitest + MSW + QueryClient real | Hooks com otimismo e rollback (curtir/seguir/salvar), infinite queries, `RealtimeBridge` (evento → cache), mapeamento de erro → UI | fluxos de cada feature |
| Acessibilidade | `vitest-axe` em componentes; `@axe-core/playwright` nas páginas E2E | zero violações sérias/críticas | — |
| Contrato | Vitest contra staging (§8.4) | schemas Zod × respostas reais | quando backend existir |
| E2E | Playwright (Chromium mobile Pixel 7 + WebKit iPhone 14 + Desktop Chrome), app com MSW cenário `default` e `seed` resetável via `/__mock/reset` | ver abaixo | 100% dos fluxos críticos |
| Visual | Playwright `toHaveScreenshot` nas 16 telas dos modelos (mobile 390×844) | regressão visual | — |

**Fluxos críticos E2E** (`tests/e2e/`):
1. `onboarding.spec` — boas-vindas → cadastro → gêneros → Início personalizado.
2. `auth.spec` — login, logout, sessão expirada (401 → refresh → retry), esqueci/redefinir senha.
3. `paywall-pix.spec` — novela → ep. bloqueado → paywall (temporada recomendada) → pagamento Pix → simular confirmação → aprovado → player do ep. 04 desbloqueado.
4. `paywall-cartao.spec` — cartão aprovado e recusado (`…0002`) → tela "falhou" → trocar método.
5. `player.spec` — play, progresso salvo, swipe próximo, autoplay, fim do grátis abre paywall, comentários em sheet, back fecha sheet.
6. `social.spec` — seguir canal (otimista), salvar na lista, comentar, curtir; anônimo é levado ao login e a ação é executada após login (`pendingIntent`).
7. `chat.spec` — abrir conversa com criador pelo canal, enviar mensagem, receber resposta mock em tempo real, ✓✓ lida.
8. `report.spec` — denunciar episódio (modal interceptado) e acesso direto à URL (página cheia).
9. `studio-onboarding.spec` — 3 etapas, validação de @ indisponível.
10. `studio-publicar.spec` — nova novela → novo episódio com upload (arquivo fixture pequeno) → progresso → processando → publicar/agendar → aparece no lado espectador.
11. `studio-reordenar.spec` — dnd de episódios (teclado também) e rollback em erro.
12. `offline.spec` — com `context.setOffline(true)`: banner, Minha lista em cache, `/offline`.

---

## 19. CI/CD

GitHub Actions (`.github/workflows/ci.yml`), em PR e `main`:
1. `install` (pnpm, cache) → 2. `typecheck` (`tsc --noEmit`) → 3. `lint` (ESLint + boundaries + i18n) + `prettier --check` + `knip` → 4. `test:unit` (Vitest, cobertura no PR) → 5. `build` (`next build`, mocks off **e** on) → 6. `test:e2e` (Playwright sharded 3×, contra `next start` com MSW, artefatos: trace/vídeo em falha) → 7. `lighthouse-ci` (budgets §16) + `size-limit` → 8. Preview deploy (Vercel ou equivalente) com `NEXT_PUBLIC_API_MOCKS=true` para revisão de produto/design.
- `main` → deploy staging (backend real quando existir, mocks off) → testes de contrato + smoke E2E → promoção manual para produção.
- Sourcemaps → Sentry; release tagging por SHA.
- Renovate semanal; Husky pre-commit (lint-staged) e commit-msg (commitlint).

---

## 20. Convenções de código

- **Nomes**: componentes `PascalCase.tsx`; hooks `useCamelCase.ts`; demais `kebab-case.ts`. Um componente por arquivo. Tipos de domínio em inglês (`Novela`, `Episode` — "Novela" mantido por ser termo de produto).
- **Exports nomeados** (sem default, exceto `page/layout/route` exigidos pelo Next).
- **Imports**: alias `@/` → `src/`; ordem automática (eslint-plugin-import / simple-import-sort).
- **Componentes**: Server por padrão; `"use client"` declarado no menor nó; props tipadas com `interface XProps`; variantes via `cva`; nada de `any` (`@typescript-eslint/no-explicit-any: error`).
- **Dados**: componentes nunca chamam `apiFetch`; usam hooks `features/*/api`. Hooks retornam o objeto do TanStack sem remapear.
- **Formulários**: schema Zod em `features/<x>/schemas.ts` compartilhado entre form e mock handler; mensagens de erro via i18n.
- **Estilo**: só tokens (sem hex soltos — lint `no-arbitrary-colors` via `eslint-plugin-tailwindcss` config); mobile-first (`md:`/`lg:` para desktop).
- **Acessibilidade**: todo botão-ícone com `aria-label`; foco visível; alvos ≥ 44 px; `prefers-reduced-motion` respeitado.
- **Git**: Conventional Commits (`feat(player): …`), branches `feat/…`, PR pequeno com screenshot/vídeo e checklist (estados loading/vazio/erro/offline cobertos).
- **Docs**: ADRs curtos em `docs/adr/NNN-titulo.md` para decisões que mudarem este documento.

---

## 21. Ordem de implementação sugerida (macro)

1. Fundação: projeto, tokens, `components/ui`, layouts (`(app)`, `(player)`, `studio`), env, `apiFetch`, BFF, MSW + seeds, Query/Zustand providers, i18n, CI.
2. Auth + onboarding + guardas.
3. Início, Descobrir, Busca, Categoria, Novela (abas), Personagem, Canal.
4. Player + progresso + prefetch + comentários.
5. Paywall → checkout → Pix/Cartão → aprovado/falhou → compras/entitlements.
6. Seguindo, Minha lista, Perfil, Notificações, Inbox/Chat (realtime), Denúncia, Configurações.
7. Studio: onboarding → novelas → episódios (upload) → monetização → analytics → ganhos/saques.
8. PWA/offline, SEO/OG, analytics de produto, hardening (CSP, budgets, E2E completos).

---

## 22. Pontos que DEPENDEM do backend (perguntas abertas)

> Lista consolidada e deduplicada com as perguntas dos planos 03/04/05 em **06-revisao-cruzada.md §7** (use aquela como fonte para a reunião com o backend).

**Autenticação e sessão**
1. Backend emite **JWT** (podemos validar claims no middleware via JWKS) ou token opaco? Tempo de vida de access/refresh? Rotação com detecção de reuso?
2. Cookies httpOnly emitidos pelo **backend no domínio-pai** (`.trama.app`) ou pelo **BFF do Next** (nossa proposta padrão)? Domínios finais de web/API/CDN?
3. Login social (Google/Apple) no lançamento? Verificação de e-mail obrigatória antes de comprar/comentar?
4. Regras de `username` (tamanho, caracteres, reservados) e se usuário comum e canal compartilham namespace de `@`.
5. Idade mínima / data de nascimento no cadastro (classificação indicativa 16/18 exige gate?).

**Catálogo e playback**
6. Formato do identificador público de episódio (`t1e04`?) e slugs: estáveis? histórico de slugs com 301?
7. Episódio "teaser" (modelo 11): é um episódio especial grátis, um asset separado, ou anexo de chat?
8. **Inconsistência nos modelos**: paywall (07) diz "Temporada completa · Episódios 04 ao 08 (5 episódios)" e pagamento (08) diz "Temporada completa · 24 episódios" pelo mesmo R$ 14,90. A oferta "temporada" desbloqueia só os restantes bloqueados ou a temporada inteira? Preço muda conforme episódios já comprados (crédito)?
9. Numeração de episódios (modelo 16 mostra Ep.01, 02, 08, 09, 10 em sequência): `number` é editável/independente da `position`? Reordenar renumera?
10. HLS: URL assinada por sessão, cookies do CDN ou token por segmento? Tempo de expiração? Há DRM (Widevine/FairPlay) — impacta escolha do player?
11. Regra de contagem de view (X segundos? %?) e quem a registra (cliente vs. logs do CDN).
12. Legendas: geradas automaticamente pelo backend? Idiomas?
13. Busca: engine (Postgres FTS / Meilisearch / Algolia)? Suporte a typo-tolerance e sugestões? Precisamos de chave de busca no cliente (Algolia) — afeta CSP e arquitetura.

**Social e tempo real**
14. Tempo real: **WebSocket**, **SSE** ou serviço gerenciado (Pusher/Ably/Supabase Realtime)? Autenticação por ticket? Garantia de ordem/entrega e cursor de resync?
15. Conversas: só espectador↔criador ou também usuário↔usuário? Grupos? Anexos permitidos (imagem, episódio, novela)? Recibos de leitura e "digitando"?
16. Moderação: comentários passam por filtro automático antes de aparecer (estado `pending`)? Criador pode ocultar/fixar? Lista de motivos de denúncia vem do backend (para i18n)?
17. Conta privada: seguir usuário vira solicitação? O que fica oculto?
18. Web Push: backend vai enviar (VAPID)? Quais tipos?

**Pagamentos**
19. **PSP** (Mercado Pago, Pagar.me, Stripe BR, Asaas, Iugu…)? Define SDK de tokenização de cartão, 3DS, CSP e telas de Pix.
20. Parcelamento no cartão? Salvar cartão? Cupons/descontos/preço promocional (`compareAt`)?
21. Expiração do Pix e do checkout; confirmação via webhook → evento realtime `payment.updated` (ou só polling)?
22. Política de reembolso/chargeback e efeito nos entitlements; recibo/nota fiscal (`receiptUrl`)?
23. Moeda virtual/"moedas" ou assinatura mensal no futuro? (Afeta modelo `Offer` — hoje só compra avulsa.)

**Studio**
24. Upload: **S3 multipart pré-assinado** ou **tus**? Tamanho máx., formatos, duração máx., proporção obrigatória 9:16? Transcodificação (Mux/Cloudflare Stream/MediaConvert) e eventos de progresso de processamento?
25. Crop/geração de thumbnail: cliente envia imagem pronta ou backend extrai frames sugeridos?
26. Agendamento: fuso horário de referência; quem publica (job do backend)?
27. Revisão de conteúdo antes de publicar (`under_review`)? Prazo? Notificação de aprovação/remoção?
28. Regras de preço (mín./máx., sugeridos), taxa da plataforma (%) e quantos episódios grátis mínimos.
29. Recebimentos: KYC (documento, selfie)? PF e PJ? Somente Pix ou também conta bancária? Valor mínimo de saque, prazo de liberação (D+30?), taxas, frequência.
30. Analytics: granularidade e atraso dos dados (tempo real vs. D-1)? Métricas de retenção por segundo disponíveis?
31. Criador pode ter mais de um canal? Equipes/colaboradores no canal?
32. Declaração "Produzida com IA": obrigatória e imutável após publicar? Metadados de ferramentas usadas?

**Geral**
33. Padrão de erro (proposta: RFC 9457 + `code` estável) e de paginação (cursor) — aceitos?
34. Publicação de **OpenAPI** (para gerar/validar contratos) e ambiente de **staging** com seeds para testes de contrato/E2E.
35. `Idempotency-Key` suportado em checkouts, pagamentos, saques e publicação?
36. Webhook de revalidação (`/api/webhooks/revalidate`) ao publicar/editar novela/episódio/canal — backend consegue chamar?
37. Endpoint de sitemap paginado e de `config`/feature flags.
38. LGPD: exportação de dados do usuário, exclusão (prazo/soft delete), registro de consentimento de cookies — onde fica?
39. Rate limits por endpoint (para UX de cooldown).
40. CDN de imagens com transformação on-the-fly (resize/AVIF) ou usamos o otimizador do Next (custo)?
