# TRAMA — Plano 03: Lado Espectador

> Responsável: Agente Espectador. Segue `00-briefing-base.md` (stack, tokens, navegação, formato por tela).
> Escopo: auth, onboarding, Início, Descobrir/Busca, Novela, Player, Personagem, Canal do criador, Seguindo, Minha lista, Histórico, Perfil.
> Fora de escopo (apenas referenciado como **ver SOC**): comentários, chat/DM, notificações, denúncia, paywall/pagamento/compras, configurações — plano `04-social-monetizacao.md`.

---

## 0. Convenções deste plano

### 0.1 Grupos de rota (Next.js App Router)
| Grupo | Shell | Telas |
|---|---|---|
| `(public)` | sem nav, tela cheia | Splash, Onboarding |
| `(auth)` | header simples (← + logo centralizado, como modelo 03) | Login, Cadastro, Verificação de idade (ESP-23), Esqueceu, E-mail enviado, Redefinir |
| `(onboarding)` | header com logo + "Pular" | Gêneros (ESP-08) — grupo conforme 02 §3.1 |
| `(app)` | `AppHeader` (logo + busca + sino) + `BottomNav` (Início · Descobrir · Seguindo · Perfil); no desktop ≥1024px `BottomNav` vira `SideNav` | todas as demais |
| `(player)` | tela cheia preta, sem header nem nav | Player |

Ícones da nav (decisão do briefing): Início = `House`, Descobrir = `Compass`, Seguindo = `Heart`, Perfil = `User`. O modelo 05 usa lupa em Descobrir e o 12 usa camadas em Seguindo — **ignorar, usar os do briefing**.

### 0.2 Regras transversais
- **Guard de sessão**: rotas `(app)` são navegáveis como visitante (Início, Descobrir, Busca, Novela, Canal, Personagem, Player de episódios gratuitos). Ações que exigem conta (Seguir, Salvar, Curtir, Comentar, Comprar, Seguindo, Perfil) abrem o `AuthGateSheet` ("Entre para seguir esta novela") com Entrar/Criar conta e retornam à ação após login (`?next=` + ação pendente no Zustand `sessionStore.pendingIntent` (02 §9.5)).
- **Offline**: `OfflineBanner` fixo no topo ("Você está offline. Mostrando o que já foi carregado.") + dados do cache do TanStack Query (persistido em IndexedDB). Ações de escrita ficam desabilitadas com tooltip, exceto progresso do player, que é enfileirado e reenviado.
- **Erro genérico**: `ErrorState` (ícone + "Não foi possível carregar" + botão "Tentar de novo"); nunca culpar o usuário.
- **Loading**: <100ms nada; até 1s spinner inline; acima disso skeleton (padrão do modelo 04: blocos `#161A2B` com shimmer diagonal + "Carregando…" com spinner roxo no topo apenas na carga inicial do Início).
- **Selo IA**: toda novela exibe `AiBadge` ("Produzida com IA" — texto único em todo o produto, 01 §4.3) na página da novela, no início de cada episódio no player e na aba Sobre. Em cards, `AiBadge` variante `icon` (`Sparkles` 12px com `aria-label="Produzida com IA"`) quando `aiGenerated`. Espaço reservado para credencial C2PA ("Como foi feita", pós-MVP).
- **Classificação indicativa** (estudo legal §4, P0): `RatingBadge` oficial (L, 6, 10, 12, 14, 16, 18 — cores e letras do ClassInd) em **todo card** de novela (canto inferior), no cabeçalho da página da novela com os **descritores de conteúdo** ("Violência", "Linguagem imprópria"…) e no **início de cada episódio** do player por 5 s (badge + descritores + selo IA, canto superior esquerdo). Conteúdo acima da faixa permitida para a conta passa pelo `AgeGate` (ESP-24); a regra vem do backend (`viewer.ageGate`), nunca é calculada no front.
- **Menores de 18** (ECA Digital): para contas com `ageBand` < 18 o front aplica os padrões que o backend devolver em `Me.protections` (perfil privado, DMs restritas, sem recomendações/anúncios perfilados, compras conforme `purchaseBlocked`); nenhuma tela mostra publicidade perfilada a essas contas. Itens patrocinados (se existirem) sempre com rótulo "Patrocinado".
- **Consentimento de cookies**: `CookieBanner` (ESP-22) no layout raiz; nenhum script não essencial roda antes da escolha (`consentStore`).
- **Legendas**: todo episódio tem faixa pt-BR (enviada pelo criador ou gerada automaticamente — STU-14); preferência `captions` (SOC-34) liga por padrão.
- **Preços** sempre `Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'})`.
- **Paginação**: cursor (`?cursor=&limit=`), listas com `useInfiniteQuery` + `IntersectionObserver`.

### 0.3 Tipos (revisão cruzada — 06 §3)
**Fonte de verdade dos tipos: `02-arquitetura.md` §6 e §6.1** (schemas Zod em `src/lib/contracts`). O rascunho deste plano foi removido; mapeamento dos nomes usados nas telas:

| Nome usado aqui | Tipo canônico (02) | Observações |
|---|---|---|
| `NovelaCard` (dado) | `NovelaSummary` | `isAiGenerated` → `aiGenerated`; `rating` → `ageRating` (+ `contentDescriptors`); `status` (ongoing/completed/hiatus) → `runStatus`; `posterUrl`/`bannerUrl` → `poster` (2:3) / `cover` (16:9); `creator` → `channel`; `logline` adicionado |
| `Novela` | `Novela` | `aiDisclosure` → `aiDisclosure { elements, tools?, note? }`; `viewer.following/saved` → `viewer.isFollowing/isSaved`; `ownsSeasonIds` → via `GET /me/entitlements`; `nextEpisodeAt` adicionado |
| `Season`, `Price` | `SeasonSummary`, `Money` | **dinheiro sempre em centavos** (`Money.amountCents`) |
| `Episode` | `EpisodeSummary` / `Episode` | `access: 'free'\|'unlocked'\|'locked'` → `access: 'free'\|'paid'` + `viewer.locked` + `viewer.purchased`; `thumbUrl` → `thumbnail` |
| `PlaybackInfo` | `PlaybackInfo` | `subtitles` → `captions`; próximo/anterior em `Episode.next/prev` |
| `ProgressMini`, `ContinueItem` | `ContinueWatching` | |
| `CharacterMini`, `Character` | `Character` | `role`, `traits`, `galleryUrls`, `appearsInEpisodes` adicionados (02 §6.1) |
| `CreatorMini`, `Creator` | `Pick<Channel,…>`, `Channel` | `acceptsMessages` → `viewer.canMessage`; `links`, `joinedAt`, `banner` adicionados |
| `UserPublic`, `Me` | `User`, `Me` | `handle` → `username`; `onboardingDone` → `onboarding.genresChosen`; `creatorStatus` → `creator.status`; `unreadNotifications` → `unread.notifications`; `ageBand`, `accountStatus`, `consents` adicionados |
| `EpisodeFeedItem` | `FollowingFeedItem` (02 §6.1) | |
| `Paginated<T>`, `ApiError` | `Page<T>`, `ApiError` (RFC 9457) | |

---

## 1. Telas

### ESP-01 — Splash
- Rota: `/` (primeira carga do PWA; componente `SplashGate` no layout raiz, não é rota própria)
- Modelo de referência: `01-splash.jpeg`
- Objetivo: mascarar o boot (hidratação, leitura de sessão, prefetch do Início) com a marca.
- Layout (de cima p/ baixo): fundo `#0B0D17` com glow radial roxo central e duas fitas de filme roxas desfocadas (canto superior direito e inferior direito, imagem estática otimizada) · logo TRAMA grande centralizado (≈80% largura, máx 320px) · slogan "Toda história tem um próximo episódio." · a ~75% da altura, `ProgressBar` fina (6px, trilho `#2A2F45`, preenchimento gradiente roxo), largura 64%.
- Componentes usados: `Logo` (variant `full`, size `xl`), `ProgressBar`, `SplashBackground`.
- Estados:
  - loading: barra avança conforme etapas reais (sessão 30%, `GET /me` 60%, prefetch home 100%); mínimo 600ms, máximo 1,5s (02 §3.1) (depois disso segue mesmo sem prefetch).
  - erro: `GET /me` falha por rede → segue como visitante, sem mensagem.
  - offline: segue para o Início com dados em cache + `OfflineBanner`.
  - vazio/sucesso: n/a.
- Interações e navegação: sem interação. Destino: (a) primeiro acesso (cookie `trama_seen_onboarding` ausente — lido também pelo middleware, 02 §4.2) → ESP-02; (b) logado com `onboarding.genresChosen=false` → ESP-08; (c) senão → ESP-09. Splash só aparece em cold start (não em navegações internas). Em `prefers-reduced-motion`, barra sem animação de shimmer.
- Dados (endpoints + tipos): `GET /me → Me | 401`; prefetch `GET /home → HomeFeed` (ver ESP-09).
- Critérios de aceite: aparece apenas no cold start; nunca passa de 1,5s; roteia corretamente nos 3 casos; logo e slogan legíveis em 320px de largura; LCP do logo < 1s (imagem/SVG inline).

### ESP-02 — Onboarding (3 slides)
- Rota: `/boas-vindas`
- Modelo de referência: `02-onboarding.jpeg` (slide 1); slides 2 e 3 derivados do mesmo layout.
- Objetivo: apresentar a proposta e levar ao cadastro.
- Layout (de cima p/ baixo): arte 3D em tela cheia ocupando ~60% superior, com degradê para o fundo · sobreposto no topo: logo TRAMA centralizado + "Pular" à direita · título (bold, 2 linhas, centralizado) · subtítulo (3 linhas máx., cinza claro) · `PaginationDots` (3 pontos, ativo roxo) · botão primário "Começar" (largura total, 52px) · link "Já tenho conta".
- Conteúdo dos slides:
  1. Arte: Zé Limão × Tomate na Feira da Vila. **"Sua próxima novela começa aqui."** / "Histórias rápidas, personagens inesquecíveis e novos episódios todos os dias."
  2. Arte: Família Caju no sofá vendo celular, com setas de swipe. **"Um episódio puxa o outro."** / "Capítulos de 2 a 4 minutos na palma da mão. Deslize para cima e descubra o que acontece depois."
  3. Arte: Zé Pomba no bar com claquete e brilho roxo de IA. **"Siga, comente e até crie a sua."** / "Acompanhe seus criadores favoritos, converse com eles e, quando quiser, dê vida à sua própria novela com IA no TRAMA Studio."
- Componentes usados: `Logo`, `OnboardingCarousel` (Embla), `PaginationDots`, `Button` (primary, ghost/link).
- Estados: loading — imagens com `placeholder="blur"`; o slide 1 é pré-carregado no splash. erro de imagem → fundo gradiente roxo com o texto intacto. offline → funciona (assets no precache do PWA). vazio/sucesso: n/a.
- Interações e navegação: swipe horizontal ou toque nos dots troca slide. **Decisão**: "Começar" em qualquer slide vai para ESP-04 (Cadastro) — o modelo mostra "Começar" já no slide 1; o swipe é opcional. "Pular" → ESP-09 como visitante (decisão de comportamento deste plano; 02 §3.1 atualizado para refletir). "Já tenho conta" → ESP-03. Ao sair, grava o cookie `trama_seen_onboarding=1`. Autoavanço a cada 5s pausado ao tocar e desligado com `prefers-reduced-motion`.
- Dados (endpoints + tipos): nenhum (conteúdo estático em `src/content/onboarding.ts`).
- Critérios de aceite: 3 slides com textos acima; swipe e teclado (←/→) funcionam; dots com `aria-label="Slide 2 de 3"`; "Pular" leva ao Início sem login; não reaparece após visto.

### ESP-03 — Login
- Rota: `/entrar?next=`
- Modelo de referência: derivada (padrão do modelo 03: header ← + logo, ilustração de linha roxa, título bold, inputs com rótulo acima e ícone à esquerda).
- Objetivo: autenticar por e-mail/senha ou Google/Apple.
- Layout (de cima p/ baixo): header (← + logo) · título "Que bom te ver de novo" + subtítulo "Entre para continuar suas novelas." · `Button` social "Continuar com Google" (contorno, ícone G) · "Continuar com Apple" (contorno, ícone Apple) · `Divider` com "ou" · campo **E-mail** (ícone `Mail`) · campo **Senha** (ícone `Lock`, toggle olho) · link à direita "Esqueceu a senha?" · botão primário "Entrar" · rodapé "Não tem conta? **Criar conta**".
- Componentes usados: `AppHeader (focus)`, `Button` (primary, outline, link), `SocialAuthButton`, `Divider`, `Input`, `Input (password)`, `InfoCallout (danger)`.
- Estados:
  - loading: botão "Entrar" com spinner e texto "Entrando…", campos desabilitados; botões sociais mostram spinner próprio.
  - erro: 401 → `InfoCallout (danger)` acima do botão "E-mail ou senha não conferem. Confira e tente de novo."; 429 → "Muitas tentativas. Aguarde 1 minuto."; erro de rede → toast "Sem conexão. Tente de novo."; OAuth cancelado → nada.
  - offline: botões desabilitados + `OfflineBanner`.
  - sucesso: redireciona para `next` ou ESP-09 (ESP-08 se `onboarding.genresChosen=false`); executa `pendingIntent`.
- Interações e navegação: validação Zod no blur (e-mail válido, senha ≥ 8); erro some ao digitar. Enter submete. Google/Apple usam o SDK do provedor (Google Identity Services / Sign in with Apple JS) para obter o `idToken` e chamam o BFF `POST /api/auth/social`. "Esqueceu a senha?" → ESP-05 levando o e-mail digitado. "Criar conta" → ESP-04.
- Dados (endpoints + tipos): BFF `POST /api/auth/login {email, password}` (→ backend `POST /auth/login`) devolve só `user: Me`; social: BFF `POST /api/auth/social {provider:'google'|'apple', idToken}` (→ `POST /auth/social`, resposta com `isNew`). Tokens só em cookie httpOnly (02 §5.2).
- Critérios de aceite: login funcional com mock (usuário seed); `next` respeitado; mensagens de erro conforme acima; `autocomplete="email"`/`"current-password"`; navegável só com teclado; botão de submit sempre clicável (validação mostra erros, não bloqueia).

### ESP-04 — Cadastro
- Rota: `/cadastro?next=`
- Modelo de referência: derivada (mesmo padrão de ESP-03).
- Objetivo: criar conta de espectador.
- Layout (de cima p/ baixo): header · título "Crie sua conta" + "Leva menos de um minuto." · Google / Apple · divisor "ou" · **Nome** (ícone `User`) · **E-mail** · **Senha** (com `PasswordStrength`: barra de 3 níveis + regra "mínimo 8 caracteres, 1 número") · **Data de nascimento** (`DateField` dd/mm/aaaa; ajuda "Usamos para proteger menores e respeitar a classificação indicativa." + link "Por que pedimos?") · `ConsentCheckbox` obrigatório, **desmarcado por padrão**: "Li e aceito os **Termos de uso** e a **Política de privacidade**" (links abrem `LegalSheet`) · bloco separado "Opcional" com dois `ConsentCheckbox` desmarcados: "Quero receber novidades por e-mail" e "Personalizar recomendações com base no que assisto" (ocultos/forçados a falso se a idade informada for < 18) · botão "Criar conta" · rodapé "Já tem conta? **Entrar**".
- Componentes usados: `AppHeader (focus)`, `SocialAuthButton`, `Divider`, `Input`, `Input (password)`, `PasswordStrength`, `DateField`, `ConsentCheckbox`, `Button`, `LegalSheet`.
- Estados: loading → botão "Criando conta…"; erro 409 e-mail → erro no campo "Este e-mail já tem conta. **Entrar**?"; 422 → erros por campo vindos de `fields`; idade abaixo de `config.signup.minAge` (padrão conservador **16**, configurável no backend — decisão pendente 06 §6) ou 403 `AGE_BELOW_MINIMUM` → ESP-23 (sem criar conta); `accountStatus='pending_guardian'` → ESP-23 (vínculo do responsável, só com `guardianFlowEnabled`); 16–17 → ESP-23 estado "Proteções da sua conta" e depois ESP-08; offline → desabilitado; sucesso adulto → ESP-08.
- Interações e navegação: validação no blur; checkbox de termos obrigatório (erro ao submeter sem marcar); consentimentos opcionais nunca são pré-marcados nem condicionam o cadastro; data de nascimento não editável depois (só via suporte). Social → mesmo fluxo de ESP-03 e, se conta nova, ESP-08.
- Dados (endpoints + tipos): BFF `POST /api/auth/register` → backend `POST /auth/register {email, password, displayName, birthDate: 'YYYY-MM-DD', acceptTerms: true, termsVersion, privacyVersion, consents: {marketingEmail: boolean, personalization: boolean}}` → `user: Me` (com `ageBand`/`accountStatus`); `GET /legal/terms`, `GET /legal/privacy → {version, html, updatedAt}`; `GET /config → {signup: {minAge, guardianFlowEnabled}}`.
- Critérios de aceite: conta criada no mock e sessão ativa; e-mail duplicado tratado; data validada; aceite de termos registrado com versão (`termsVersion`, `privacyVersion`) e consentimentos opcionais registrados separadamente; nenhuma idade mínima fixada no código (vem de `/config`); foco vai para o primeiro campo com erro.

### ESP-05 — Esqueceu a senha
- Rota: `/esqueci-senha?email=`
- Modelo de referência: `03-esqueceu-senha.jpeg`
- Objetivo: solicitar link de recuperação.
- Layout (de cima p/ baixo): header (← + logo) · ilustração de linha roxa (envelope + chave + traços de brilho, SVG) · título "Esqueceu a senha?" · texto "Informe o e-mail da sua conta para receber um link de recuperação." · campo **E-mail** (ícone `Mail`, pré-preenchido via query) · botão "Enviar link de recuperação" · link "Voltar para o login".
- Componentes usados: `AppHeader (focus)`, `LineIllustration` (`mail-key`), `Input`, `Button`.
- Estados: loading → "Enviando…"; erro de rede → toast com "Tentar de novo"; 429 → "Aguarde 60s para pedir outro link."; offline → desabilitado; sucesso → ESP-06. Por segurança, e-mail inexistente também vai para sucesso.
- Interações e navegação: ← e "Voltar para o login" → ESP-03.
- Dados (endpoints + tipos): `POST /auth/password/forgot {email} → 204`.
- Critérios de aceite: fiel ao modelo; resposta não revela se o e-mail existe; e-mail inválido mostra erro no blur.

### ESP-06 — E-mail enviado
- Rota: `/esqueci-senha` — estado `enviado` da mesma rota (02 §3.1 "Estado e-mail enviado"); sem rota própria
- Modelo de referência: derivada (layout de ESP-05).
- Objetivo: confirmar envio e orientar próximo passo.
- Layout (de cima p/ baixo): header · ilustração de linha (envelope aberto com check verde) · título "Confira seu e-mail" · texto "Enviamos um link para **m\*\*\*\*na@email.com**. Ele vale por 30 minutos." · botão primário "Abrir app de e-mail" (só mobile; `mailto:`) · botão outline "Reenviar link" com contagem "Reenviar em 0:45" · link "Voltar para o login" · dica pequena "Não achou? Olhe a caixa de spam."
- Componentes usados: `AppHeader (focus)`, `LineIllustration` (`mail-check`), `Button`, `CountdownButton`.
- Estados: loading reenvio → spinner no botão; sucesso reenvio → toast "Link reenviado."; erro → toast com recuperação; offline → reenviar desabilitado.
- Interações e navegação: reenviar habilita após 60s; voltar → ESP-03.
- Dados (endpoints + tipos): `POST /auth/password/forgot {email}` (reenvio).
- Critérios de aceite: e-mail mascarado; contagem regressiva funciona e persiste em refresh (timestamp em sessionStorage).

### ESP-07 — Redefinir senha
- Rota: `/redefinir-senha?token=`
- Modelo de referência: derivada.
- Objetivo: definir nova senha a partir do link.
- Layout (de cima p/ baixo): header · ilustração (cadeado com chave) · título "Crie uma nova senha" · **Nova senha** + `PasswordStrength` · **Confirmar senha** · botão "Salvar nova senha".
- Componentes usados: `AppHeader (focus)`, `LineIllustration` (`lock`), `Input (password)`, `PasswordStrength`, `Button`.
- Estados: loading inicial → valida token (spinner inline); token inválido/expirado → `ErrorState` "Este link expirou" + botão "Pedir novo link" (→ ESP-05); loading submit → "Salvando…"; sucesso → toast "Senha alterada. Você já está conectado." e entra logado em ESP-09; offline → desabilitado.
- Interações e navegação: senhas diferentes → erro no campo de confirmação.
- Dados (endpoints + tipos): `GET /auth/password/reset/validate?token= → {valid, email?}`; `POST /auth/password/reset {token, newPassword} → 204`; em seguida o BFF faz login automático (**pergunta ao backend**: o reset pode já devolver tokens? ver 06 §7).
- Critérios de aceite: token inválido tratado; senha validada; login automático após sucesso.

### ESP-08 — Escolha de gêneros favoritos
- Rota: `/generos`
- Modelo de referência: derivada (chips do modelo 05 + cards de categoria).
- Objetivo: personalizar recomendações logo após o cadastro.
- Layout (de cima p/ baixo): header com logo + "Pular" à direita · `Stepper` discreto "1 de 2" · título "O que você curte assistir?" · subtítulo "Escolha pelo menos 3 gêneros. Dá para mudar depois." · grade 2 colunas de `CategoryTile (selectable)` (arte da categoria como no modelo 05: Comédia, Drama, Ficção, Aventura, Fantasia, Surreal, Romance, Suspense, Terror, Mistério, Família, Musical) com check roxo e borda roxa 2px quando selecionado · barra fixa inferior: contador "3 selecionados" + botão "Continuar" (habilitado com ≥3).
  - Passo 2 de 2 (mesma rota, `?passo=2`): "Siga alguns criadores" — lista de `CreatorRow` sugeridos pelos gêneros (avatar, nome, verificado, "12 novelas") com botão "Seguir"; botão "Concluir".
- Componentes usados: `Stepper`, `CategoryTile (selectable)`, `StickyActionBar`, `CreatorRow`, `FollowButton`, `Button`.
- Estados: loading → grade de 8 skeletons; erro → `ErrorState`; sucesso → ESP-09 com toast "Pronto! Seu Início foi personalizado."; offline → botão desabilitado; vazio (sem sugestões de criador) → pula passo 2.
- Interações e navegação: tocar alterna seleção (haptic leve em mobile); "Pular" marca `onboarding.genresChosen=true` sem gêneros.
- Dados (endpoints + tipos): `GET /genres → Genre[]`; `PUT /me/genres {genreIds: ID[]} → Me` (marca `onboarding.genresChosen=true`; "Pular" envia `genreIds: []`); `GET /channels/suggested?genreIds= → Channel[]`; `POST /channels/:id/follow`.
- Critérios de aceite: mínimo 3 para continuar; tiles com `role="checkbox"` e `aria-checked`; seleção salva e refletida em "Recomendado para você"; não reaparece após concluído.

### ESP-09 — Início
- Rota: `/` (grupo `(app)`)
- Modelo de referência: `04-home-loading.jpeg` (estado loading); estado carregado derivado.
- Objetivo: vitrine personalizada e retomada rápida.
- Layout (de cima p/ baixo):
  1. `AppHeader`: logo TRAMA · `Search` (→ ESP-11) · `Bell` com ponto rosa se `unread.notifications>0` (→ SOC-05 `/notificacoes`).
  2. `FilterChips` rolável horizontal: "Para você" (ativo) + gêneros favoritos + "Novidades" + "Completas". Trocar chip refiltra as prateleiras abaixo do hero.
  3. `NovelaCard (hero)` 16:9 (raio 16, até 5 itens, autoplay 6s): banner da novela, degradê inferior, `StatusBadge` ("Novo episódio"/"Série em andamento"), título bold, logline 1 linha, gênero + nº de episódios, botões "Assistir" (primário pequeno, ícone `Play`) e `IconButton` "+" Salvar. `PaginationDots` abaixo.
  4. **Continuar assistindo** (só logado e com itens): `NovelaCard (continue)` horizontal 16:9 com barra de progresso e botão play circular (como no modelo), título da novela + "Ep. 03 · faltam 1 min". Menu `⋯` → "Remover do continuar assistindo".
  5. **Em alta na TRAMA**: `NovelaCard (poster)` 2:3 em carrossel, com `RankNumber` 1–10 grande à esquerda.
  6. **Novos episódios de quem você segue** (só logado e com itens): `EpisodeCard` (thumb 16:9, "Ep. 12 · Hoje", título do episódio, nome da novela, ponto roxo se não assistido). Link "Ver tudo" → ESP-17.
  7. **Recomendado para você**: `NovelaCard (poster)` 2:3 (badge rosa "RECOMENDADO" no primeiro).
  8. **Por gênero**: N prateleiras "Comédia", "Drama", … cada uma com `SectionHeader` + "Ver tudo" (→ ESP-12) + `NovelaCard (poster)`s.
  9. `BottomNav` (Início ativo, sublinhado roxo).
- Componentes usados: `AppHeader`, `FilterChips`/`Chip`, `NovelaCard (hero)`, `PaginationDots`, `SectionHeader`, `Shelf` (carrossel horizontal com snap), `NovelaCard (continue)`, `NovelaCard (poster)`, `RankNumber`, `EpisodeCard`, `StatusBadge`, `SaveButton`, `Skeleton*`, `BottomNav`.
- Estados:
  - loading (modelo 04): spinner roxo + "Carregando…" no topo, 4 chips skeleton, hero skeleton com 3 linhas, dots, "Continuar assistindo" com 2 cards skeleton (barra de progresso e play visíveis), "Em alta na TRAMA" com 3 posters skeleton. Títulos de seção já renderizados (estáticos). Cada seção sai do skeleton independentemente (queries separadas).
  - vazio: visitante/sem histórico → oculta Continuar e Seguindo; se o feed inteiro vier vazio (catálogo vazio) → `EmptyState` "Novas novelas chegando" + botão "Explorar Descobrir".
  - erro: erro por seção → a seção mostra `ErrorState (inline)` "Não carregou. Tentar de novo"; erro total → `ErrorState` tela cheia.
  - offline: `OfflineBanner` + último feed em cache; prateleiras sem cache ficam ocultas.
  - sucesso: conforme layout.
- Interações e navegação: card/hero → ESP-13; "Assistir"/play do NovelaCard (continue) → ESP-14 direto no episódio e posição salvos; pull-to-refresh (mobile) invalida `home`; scroll da página restaurado ao voltar; chips filtram via query `?genero=`.
- Dados (endpoints + tipos):
  - `GET /home?genre= → {hero: NovelaSummary[], chips, rails[]}` (02 §7.3; `rails[].kind` ∈ continue|trending|genre|new|editorial|recommended|following; chip "Para você" = sem `genre`; "Novidades"/"Completas" = valores especiais de `genre` definidos pelo backend; para contas < 18 o backend devolve rails não perfilados — estudo legal §2.3).
  - `GET /me/continue-watching?limit=10 → Page<ContinueWatching>`.
  - `GET /me/following/feed?limit=10 → Page<FollowingFeedItem>` (02 §6.1).
  - `DELETE /me/continue-watching/:novelaId`.
  - `POST /me/list/:novelaId` (Salvar).
- Critérios de aceite: estado loading idêntico ao modelo 04; cada seção carrega e falha isoladamente; Continuar abre o player na posição salva (±2s); hero acessível (pausa autoplay ao focar/hover, botões anteriores/próximos com rótulo); LCP < 2,5s em 4G com mock; sem scroll horizontal da página em 375px.

### ESP-10 — Descobrir
- Rota: `/descobrir?genero=`
- Modelo de referência: `05-descobrir.jpeg`
- Objetivo: explorar catálogo por tendência e categoria.
- Layout (de cima p/ baixo): header (logo + sino; sem lupa porque a busca está na página) · título "Descobrir" · `SearchBar` falso "Buscar novelas, personagens ou criadores" (toque → ESP-11 com foco) · `FilterChips` "Todos" (ativo) / Humor / Drama / Fantasia / Surreal / … · **Em alta na busca**: `NovelaCard (list)` (imagem 16:9 à esquerda ~48%, à direita título bold, logline 2 linhas, gênero colorido (Humor em rosa) • "32 episódios", botão play circular roxo) × 3–5 · **Explore por categoria**: grade 2 colunas de `CategoryTile` (gradiente da cor do gênero + personagem 3D + nome grande: Comédia, Drama, Ficção, Aventura, …) · `BottomNav` (Descobrir ativo).
- Componentes usados: `AppHeader`, `PageTitle`, `SearchBar` (modo trigger), `FilterChips`, `NovelaCard (list)`, `CategoryTile`, `SectionHeader`, `BottomNav`.
- Estados: loading → lista com 3 `NovelaCard (list)` skeleton + 4 tiles skeleton; vazio (chip sem resultados) → `EmptyState` "Nada em Surreal ainda" + "Ver todos"; erro → `ErrorState (inline)` por seção; offline → cache + banner.
- Interações e navegação: chip ≠ Todos filtra "Em alta na busca" pelo gênero e rola tiles para o gênero; card → ESP-13; play do card → ESP-14 (primeiro episódio ou continuação); tile → ESP-12.
- Dados (endpoints + tipos): `GET /discover?genre= → {trendingSearches, categories, featured}` (02 §7.3; `featured` alimenta "Em alta na busca"); `GET /genres`.
- Critérios de aceite: fiel ao modelo 05 (exceto ícone da nav = bússola); gênero com sua cor (`Genre.color`); chips com `aria-pressed`; tiles com texto legível (contraste AA sobre a arte via degradê).

### ESP-11 — Busca
- Rota: `/busca?q=&tipo=novelas|personagens|canais&genero=`
- Modelo de referência: derivada (campo do modelo 05).
- Objetivo: encontrar novela, personagem ou criador.
- Layout (de cima p/ baixo): barra fixa: ← + `SearchBar` com foco automático, botão "✕" limpar · **Sem termo**: "Buscas recentes" (lista com ícone `Clock`, termo, "✕" por item, "Limpar tudo") + "Em alta" (chips de termos populares) · **Com termo (debounce 300ms)**: `Tabs` Novelas / Personagens / Criadores com contagem ("Novelas 12") · resultados:
  - Novelas: `NovelaCard (list)` (mesmo do Descobrir) com destaque do termo.
  - Personagens: `CharacterRow` (avatar redondo, nome, "em Confusão na Feira").
  - Criadores: `CreatorRow` (avatar, nome + verificado, "@universodafeira · 8,2 mil seguidores", `FollowButton`).
  · **Sem resultados**: `EmptyState` com ilustração (Zé Limão com lupa) "Nada encontrado para "xyz"" + "Confira a grafia ou explore por categoria" + botão "Explorar categorias" (→ ESP-10).
- Componentes usados: `SearchBar`, `RecentSearchList`, `FilterChips`, `Tabs`, `NovelaCard (list)`, `CharacterRow`, `CreatorRow`, `FollowButton`, `HighlightText`, `EmptyState`.
- Estados: loading → 4 linhas skeleton na aba ativa (spinner inline no campo); vazio → ver acima; erro → `ErrorState (inline)`; offline → só buscas recentes locais + aviso "Busca indisponível offline".
- Interações e navegação: Enter ou parar de digitar dispara busca; termo salvo em recentes ao abrir um resultado; aba persiste em URL; resultados paginados infinitos; ← volta à tela anterior.
- Dados (endpoints + tipos): `GET /search?q=&type=novelas|characters|channels&genre=&cursor= → {novelas, channels, characters}` (cada `Page` traz `total` = contador da aba); `GET /search/suggest?q=`; `GET /search/trending → string[]`; `GET /me/search-history → string[]`; `DELETE /me/search-history?q=` (item) e `DELETE /me/search-history` (tudo) (visitante: localStorage, máx. 10).
- Critérios de aceite: debounce 300ms e cancelamento de requisição anterior (AbortController); `q` na URL (compartilhável); contadores por aba; recentes deletáveis; teclado: ↑/↓ navega resultados, Esc limpa.

### ESP-12 — Página de categoria/gênero
- Rota: `/categoria/[slug]?ordem=populares|recentes|mais-vistas&status=`
- Modelo de referência: derivada (tile do modelo 05 como cabeçalho).
- Objetivo: listar todas as novelas de um gênero.
- Layout (de cima p/ baixo): header com ← · `CategoryHero` (faixa 16:9 curta com gradiente da cor do gênero + personagem + nome "Comédia" + "128 novelas") · barra de filtros: `Tabs (segmented)` Populares/Recentes/Mais vistas + chip "Status ▾" (Todas, Em andamento, Completas) · grade 3 colunas (2 em <360px) de `NovelaCard (poster)` 2:3 com título e "32 ep." · `BottomNav`.
- Componentes usados: `CategoryHero`, `Tabs (segmented)`, `FilterChip` + `SelectSheet`, `PosterGrid`, `NovelaCard (poster)`.
- Estados: loading → grade 9 skeletons; vazio → `EmptyState` "Ainda não há novelas completas em Comédia" + "Limpar filtros"; erro → `ErrorState`; slug inexistente → 404 do app ("Categoria não encontrada" + "Ir para Descobrir"); offline → cache.
- Interações e navegação: filtros na URL; scroll infinito; card → ESP-13.
- Dados (endpoints + tipos): `GET /categories/:slug/novelas?sort=popular|recent|views&status=ongoing|completed&cursor= → Page<NovelaSummary>` + cabeçalho `{genre, novelaCount}`.
- Critérios de aceite: filtros combináveis e refletidos na URL; botão voltar restaura filtros e scroll; SSR do cabeçalho para SEO (`generateMetadata`).

### ESP-13 — Página da novela
- Rota: `/novela/[slug]?temporada=` (aba Episódios) · `/novela/[slug]/sobre` · `/novela/[slug]/relacionados` — layout compartilhado com abas (02 §3.2)
- Modelo de referência: `07-novela-paywall.jpeg`
- Objetivo: apresentar a novela e levar ao play/compra.
- Layout (de cima p/ baixo):
  1. `AppHeader` (logo + sino + busca).
  2. Cabeçalho compacto: ← · poster quadrado 80px (raio 12) · título bold "Confusão na Feira" · `StatusBadge` roxo "Série em andamento" · metadados "Comédia • Microdrama • Episódios curtos" · linha extra (derivada): `CreatorMini` "por Universo da Feira ✓" (→ ESP-16) · "1,2 mi views · 48 mil seguidores" · `RatingBadge` "12" + descritores em texto pequeno ("Violência · Linguagem imprópria") · `AiBadge` "Produzida com IA".
  3. **Ações** (derivado): botão primário largo "Assistir Ep. 1" / "Continuar Ep. 3" (com mini-progresso) · linha de `IconAction`s: Seguir (`Heart`/"Seguindo"), Salvar (`Bookmark`/"Na lista"), Compartilhar (`Share2`), Baixar? **não** (fora do MVP).
  4. `Tabs` Episódios / Sobre / Relacionados (sticky ao rolar, indicador roxo).
  5. **Aba Episódios**: seletor de temporada (`SelectSheet` "Temporada 1 ▾" se >1) · banner de oferta se houver episódios bloqueados: "Temporada completa por R$ 14,90 — economize 48%" (abre paywall) · lista de `EpisodeRow`: thumb 16:9 (~40%), "Episódio 04" (cinza), título "A invasão do fiscal", "3 min", ícone à direita: `Lock` roxo (locked), `Play` (free/unlocked), check verde (assistido), barra de progresso fina na thumb se parcial. Badge "GRÁTIS" nos episódios free quando a novela tem episódios pagos. "Novo" em episódios < 72h. Rodapé: "Próximo episódio em 18/12 às 19h" se `nextEpisodeAt`.
  6. **Aba Sobre**: sinopse (clamp 4 linhas + "Ler mais") · `AiBadge` grande "Produzida com IA" + nota de divulgação (`aiDisclosure.note`, ferramentas) · **Elenco de personagens**: carrossel de `CharacterAvatar` (redondo 72px, nome, papel) → ESP-15 · **Criador**: `CreatorCard` (avatar, nome, verificado, seguidores, `FollowButton`, botão "Mensagem" → ver SOC) · Ficha: Classificação (`RatingBadge` + texto oficial "Não recomendado para menores de 12 anos" + descritores + "Autoclassificação do criador" com link "Saiba mais"), Gêneros (chips → ESP-12), Tags, Episódios, Estreia, Status · link "Denunciar novela" (→ `/denunciar/novela/[id]`, SOC-10; disponível também para visitantes).
  7. **Aba Relacionados**: grade de `NovelaCard (poster)` "Do mesmo criador" + "Quem assistiu também viu".
  8. `BottomNav`.
  · **Modal de paywall** (modelo 07) sobre a página — especificação completa **ver SOC**; aqui só os gatilhos.
- Componentes usados: `NovelaHeader`, `StatusBadge`, `RatingBadge`, `AiBadge`, `CreatorMini`, `Button`, `IconAction`, `FollowButton`, `SaveButton`, `ShareSheet`, `Tabs`, `SelectSheet`, `OfferBanner`, `EpisodeRow`, `CharacterAvatar`, `CreatorCard`, `ExpandableText`, `PosterGrid`, `PaywallModal` (SOC).
- Estados:
  - loading: cabeçalho skeleton (quadrado + 3 linhas) + 6 `EpisodeRow` skeleton.
  - vazio: novela sem episódios publicados → "O primeiro episódio estreia em 20/12 às 19h" + botão "Seguir para ser avisado".
  - restrita por idade: `viewer.ageGate ≠ 'none'` → `AgeGate` (ESP-24) antes de qualquer play.
  - erro: 404 → "Novela não encontrada"; 451/removida → "Esta novela não está mais disponível"; rede → `ErrorState`.
  - offline: cache da página; botões de ação desabilitados.
  - sucesso: Seguir → toast "Você vai ser avisado de novos episódios."; Salvar → toast "Salvo na Minha lista" com "Desfazer".
- Interações e navegação: "Assistir/Continuar" → ESP-14 no episódio certo; `EpisodeRow` free/unlocked → ESP-14; locked → abre `PaywallModal` com o episódio pré-selecionado (ver SOC); após compra aprovada a lista revalida (cadeados somem) e o usuário volta para o player; Seguir/Salvar otimista com rollback em erro; Compartilhar → Web Share API (fallback `ShareSheet` com copiar link, WhatsApp); abas sincronizadas na URL; visitante em ação protegida → `AuthGateSheet`.
- Dados (endpoints + tipos): `GET /novelas/:slug → Novela`; `GET /me/entitlements?novelaId=` (cadeados); `GET /novelas/:id/seasons/:seasonId/episodes?cursor= → Page<EpisodeSummary>`; `GET /novelas/:id/related?group=same_channel|similar → Page<NovelaSummary>`; `POST`/`DELETE /novelas/:id/follow`; `POST`/`DELETE /me/list/:novelaId`; `POST /share-links {targetType:'novela', targetId, channel}` (métrica); paywall: `GET /novelas/:id/offers?episodeId=` (ver SOC-14).
- Critérios de aceite: fiel ao modelo 07 (cabeçalho, abas, lista com cadeados); cadeado só quando `viewer.locked=true`; `RatingBadge` + descritores e selo IA visíveis no cabeçalho; selo "Produzida com IA" sempre visível na aba Sobre; botão principal reflete progresso; `generateMetadata` + Open Graph com banner para compartilhamento; ações otimistas com rollback.

### ESP-14 — Player de episódio
- Rota: `/assistir/[slug]/[episodio]?t=` (grupo `(player)`; `episodio` = código `t1e04`; `t` = segundos)
- Modelo de referência: derivada (padrão de apps de microdrama; cores/ícones TRAMA).
- Objetivo: assistir episódios verticais em sequência, com engajamento rápido.
- Layout (de cima p/ baixo, sobreposto ao vídeo 9:16 em tela cheia; no desktop, vídeo centralizado com laterais desfocadas e controles laterais):
  1. Topo (degradê preto): ← (volta para ESP-13) · título da novela + "Ep. 04 · A invasão do fiscal" · `IconButton` `⋯` (Velocidade, Legendas, Qualidade, Denunciar → `/denunciar/episodio/[id]`, SOC-07).
  1b. **Selo de abertura** (P0 legal): nos primeiros 5 s de cada episódio, canto superior esquerdo: `RatingBadge` + descritores + `AiBadge` (some com fade; reaparece ao abrir o `⋯ › Informações`).
  2. Centro: vídeo; toque simples = mostrar/ocultar controles; duplo toque = curtir (coração animado); toque central = play/pause (ícone grande que some).
  3. Trilho de ações à direita (de cima p/ baixo): avatar do criador com "+" (Seguir criador) · `Heart` curtir + contagem · `MessageCircle` comentar + contagem (abre sheet → ver SOC) · `Bookmark` salvar · `Share2` compartilhar · `ListVideo` "Episódios".
  4. Base: nome da novela (→ ESP-13) + logline 1 linha expansível · `AiBadge` pequeno · barra de progresso arrastável (scrubber com tempo atual/total ao arrastar) · indicador "Ep. 4/32".
  5. **Sheet de episódios** (bottom sheet 70%): abas por faixa "1–30 / 31–60" e grade de números 6 colunas (assistido = cinza com check, atual = roxo, locked = cadeado) + botão "Desbloquear temporada" se houver bloqueados.
  6. **Autoplay do próximo**: nos últimos 5s aparece card "Próximo: Ep. 05 · O preço da discórdia" com contagem circular e "Cancelar".
  7. **Trava por paywall**: ao chegar (swipe ou autoplay) num episódio `locked`, o slide mostra o thumb desfocado + `Lock` + "Episódio 05 bloqueado" + botão "Desbloquear" e abre `PaywallModal` (ver SOC). Após pagamento aprovado volta a este slide e dá play automaticamente.
- Componentes usados: `VerticalPlayer` (hls.js), `PlayerFeed` (swipe vertical, 1 slide por episódio, virtualizado ±1), `PlayerTopBar`, `ActionRail`, `LikeButton` + `DoubleTapHeart`, `Scrubber`, `EpisodeGridSheet`, `UpNextCard`, `LockedSlide`, `PlayerSettingsSheet` (velocidade 0,75/1/1,25/1,5/2x; legendas Português (padrão)/Desligado/…; qualidade Auto/1080/720/480), `CaptionsOverlay`, `AiBadge`, `RatingBadge`, `AgeGate` (ESP-24), `CommentsSheet` (SOC-01), `PaywallModal` (SOC), `ShareSheet`.
- Estados:
  - loading: poster do episódio em tela cheia + spinner roxo central; trilho de ações já visível; buffering no meio → spinner sem esconder controles.
  - vazio: n/a (episódio sempre existe) — fim da novela: último slide "Você está em dia!" + "Próximo episódio em 18/12" ou "Fim da novela" + carrossel "Assista também" + botão "Seguir novela".
  - erro: falha de mídia → "Não conseguimos reproduzir este episódio" + "Tentar de novo"; URL assinada expirada → renova `playback` silenciosamente uma vez; 402/403 (sem acesso) → `LockedSlide`; 403 `AGE_RESTRICTED` → `AgeGate` (ESP-24).
  - offline: pausa, toast "Sem conexão. Retomamos quando voltar."; progresso enfileirado.
  - sucesso: reprodução; curtida otimista.
- Interações e navegação: swipe ↑ próximo episódio, ↓ anterior; teclado ↑/↓, espaço play/pause, ←/→ ±5s, M mudo, C legendas; o primeiro play da sessão começa **mudo** com botão "Ativar som" (`playerStore.muted=true` até a 1ª interação — 02 §9.5; autoplay sem som por padrão, estudo legal §8); após a 1ª interação os próximos episódios seguem com som; progresso enviado a cada 10s, no pause, no swipe e no `visibilitychange`; episódio marcado como concluído em ≥90%; posição inicial = `t` ou `viewer.progressSec`; Media Session API (título/arte na tela de bloqueio); preferências de velocidade/legenda persistem em Zustand + localStorage; visitante pode ver episódios free, mas curtir/salvar/comentar → `AuthGateSheet`.
- Dados (endpoints + tipos): `GET /novelas/:slug/episodes/:code → Episode`; `POST /episodes/:id/playback {deviceId} → PlaybackInfo` (402 `{code:'EPISODE_LOCKED', offers}` se bloqueado); `PUT /episodes/:id/progress {positionSec, durationSec, completed} → 204` (`navigator.sendBeacon` no unload); `POST /episodes/:id/like` / `DELETE /episodes/:id/like`; `POST /episodes/:id/views {sessionId, watchedSec}` (limiar de contagem definido pelo backend — 06 §7); `GET /novelas/:id/seasons/:seasonId/episodes?compact=1 → Array<Pick<EpisodeSummary,'id'|'number'|'code'|'access'|'price'|'viewer'>>` (grade); `POST /me/list/:novelaId`; comentários/paywall → ver SOC.
- Critérios de aceite: troca de episódio por swipe < 300ms com pré-carregamento do próximo (HLS manifest + primeiro segmento); nunca toca vídeo de episódio bloqueado (playback só pedido quando `viewer.locked=false` e `ageGate='none'`); selo de classificação + IA aparece no início de todo episódio; legendas pt-BR disponíveis em todo episódio e ligadas por padrão quando `preferences.captions=true`; retoma da posição salva; autoplay do próximo cancelável; legendas e velocidade funcionam e persistem; controles acessíveis por teclado e leitor de tela (`aria-label` em todos os ícones); funciona em iOS Safari (HLS nativo) e Android Chrome (hls.js); sem layout shift ao mostrar/ocultar controles.

### ESP-15 — Página de personagem
- Rota: `/personagem/[slug]` (também sheet interceptado `@modal/(.)personagem/[slug]` a partir da aba Sobre)
- Modelo de referência: derivada.
- Objetivo: aprofundar no personagem (engajamento de fã) e levar às novelas em que aparece.
- Layout (de cima p/ baixo): header com ← · arte grande do personagem (retrato 4:5, degradê para o fundo) · nome bold "Zé Limão" · `RoleBadge` "Protagonista" · "Aparece em 32 episódios" · bio (`ExpandableText`) · chips de traços ("Esquentado", "Feirante", "Coração mole") · **Galeria** (carrossel de imagens, abre `Lightbox`) · **Novelas** (`NovelaCard (list)` → ESP-13) · **Contracena com** (carrossel `CharacterAvatar`) · `CreatorMini` "Criado por Universo da Feira" · `AiBadge` "Personagem criado com IA".
- Componentes usados: `CharacterHero`, `RoleBadge`, `ExpandableText`, `FilterChips` (estático), `Gallery` + `Lightbox`, `NovelaCard (list)`, `CharacterAvatar`, `CreatorMini`, `AiBadge`.
- Estados: loading → hero skeleton + linhas; erro/404 → "Personagem não encontrado"; vazio de galeria → seção oculta; offline → cache.
- Interações e navegação: novela → ESP-13; criador → ESP-16; compartilhar via `⋯`.
- Dados (endpoints + tipos): `GET /characters/:slug → Character & {novelas: NovelaSummary[]; coStars: Character[]; channel}`.
- Critérios de aceite: todas as seções renderizam com dados mock; imagens com `alt` = nome do personagem; seções vazias somem.

### ESP-16 — Canal público do criador
- Rota: `/c/[handle]` (aba Novelas) · `/c/[handle]/sobre`
- Modelo de referência: derivada (identidade do criador vista no modelo 11: "Universo da Feira" + selo verificado roxo + "Criador").
- Objetivo: perfil público do criador para seguir, conversar e explorar suas novelas.
- Layout (de cima p/ baixo): header com ← e `⋯` (Compartilhar, Denunciar → ver SOC) · banner 3:1 (fallback gradiente roxo) · avatar 96px sobreposto · nome + `VerifiedBadge` · "@universodafeira · Criador" · stats em linha: "8 novelas · 82 mil seguidores · 4,1 mi views" · bio 3 linhas · botões: "Seguir" (primário) / "Seguindo ✓" (outline) + "Mensagem" (outline, ícone `MessageCircle`; oculto se `viewer.canMessage=false`) · `Tabs` Novelas / Sobre · **Novelas**: destaque "Mais recente" (`NovelaCard (list)` grande) + grade `NovelaCard (poster)` · **Sobre**: bio completa, links externos (com ícone `ExternalLink`, `rel="noopener nofollow"`), "Na TRAMA desde mar/2026", `AiBadge` "Este canal publica novelas produzidas com IA".
- Componentes usados: `ProfileBanner`, `Avatar`, `VerifiedBadge`, `StatRow`, `FollowButton`, `Button`, `Tabs`, `NovelaCard (list)`, `PosterGrid`, `LinkList`, `AiBadge`.
- Estados: loading → banner + avatar + 2 linhas skeleton + grade; vazio (sem novelas) → "Este criador ainda está preparando a primeira novela" + Seguir; erro/404 → "Canal não encontrado"; offline → cache, botões desabilitados; sucesso seguir → contador incrementa otimista.
- Interações e navegação: "Mensagem" → chat com criador (ver SOC; visitante → `AuthGateSheet`); novela → ESP-13; se o canal é do próprio usuário, os botões viram "Ir para o Studio".
- Dados (endpoints + tipos): `GET /channels/:handle → Channel`; `GET /channels/:handle/novelas?cursor= → Page<NovelaSummary>`; `POST`/`DELETE /channels/:id/follow`; "Mensagem" navega para `/inbox/novo?para=@handle` (→ `POST /conversations {channelHandle}`, ver SOC-04).
- Critérios de aceite: Seguir otimista com rollback; "Mensagem" respeita `viewer.canMessage`; links externos seguros; metadata OG do canal.

### ESP-17 — Seguindo
- Rota: `/seguindo?aba=novidades|seguidos`
- Modelo de referência: derivada.
- Objetivo: central do que o usuário acompanha.
- Layout (de cima p/ baixo): `AppHeader` · título "Seguindo" · `Tabs` Novidades / Seguidos · **Novidades**: feed cronológico agrupado ("Hoje", "Ontem", "Esta semana") de `EpisodeFeedCard` (thumb 16:9 grande, avatar do criador, "Universo da Feira publicou", "Confusão na Feira · Ep. 12 — O fiscal voltou", "há 2 h", botão play / cadeado se locked, ponto roxo se não assistido) + itens de anúncio do criador ("Novo trailer", "Nova novela: Bar do Zé Pomba"); · **Seguidos**: `Tabs (segmented)` Novelas / Criadores; lista `NovelaRow` (poster, título, "3 episódios novos", menu "Deixar de seguir") e `CreatorRow` (com `FollowButton`) · `BottomNav` (Seguindo ativo, ícone coração).
- Componentes usados: `AppHeader`, `Tabs`, `Tabs (segmented)`, `SectionHeader`, `EpisodeFeedCard`, `NovelaRow`, `CreatorRow`, `FollowButton`, `EmptyState`.
- Estados: loading → 4 cards skeleton; vazio Novidades → `EmptyState` (ilustração Zé Pomba com coração) "Você ainda não segue ninguém" / "Siga novelas e criadores para ver os novos episódios aqui." + "Descobrir novelas"; vazio Seguidos idem; erro → `ErrorState`; offline → cache; visitante → `AuthGateSheet` inline "Entre para acompanhar suas novelas".
- Interações e navegação: card → ESP-14 no episódio (locked → ESP-13 com paywall); abrir a aba zera o badge de novidades; "Deixar de seguir" com toast "Desfazer"; pull-to-refresh.
- Dados (endpoints + tipos): `GET /me/following/feed?cursor= → Page<FollowingFeedItem>` (`kind: 'episode'|'announcement'`, 02 §6.1); `GET /me/following?type=novelas|channels&cursor= → Page<…>`; `DELETE /novelas/:id/follow` · `DELETE /channels/:id/follow`; `POST /me/following/feed/seen {until: ISODate}`.
- Critérios de aceite: agrupamento por data correto em fuso America/Sao_Paulo; itens não vistos marcados; scroll infinito; deixar de seguir reversível.

### ESP-18 — Minha lista
- Rota: `/minha-lista?ordem=recentes|a-z|progresso`
- Modelo de referência: `12-minha-lista-vazia.jpeg` (vazio); preenchida derivada.
- Objetivo: novelas salvas para assistir depois.
- Layout (de cima p/ baixo): `AppHeader` variante `viewer-sub` (voltar + título "Minha lista"; decisão 01 §6.2b) · **Vazia**: ilustração 3D (estante roxa iluminada, marcador roxo gigante, Zé Limão espiando, pipoca) · "Sua lista ainda está vazia" · "Salve suas novelas favoritas para continuar de onde parou." · botão "Explorar novelas" (ícone `Play`) → ESP-10 · **Preenchida**: contador "12 novelas" + `SelectSheet` ordenação + botão "Editar" · grade 3 col de `NovelaCard (poster)` com barra de progresso e badge "2 novos" · modo edição: checkbox em cada card + barra inferior "Remover (3)" · `BottomNav` (Perfil ativo).
- Componentes usados: `PageTitle`, `EmptyState` (variant `illustrated`), `PosterGrid`, `NovelaCard (poster)` (com `progress`, `badge`), `SelectSheet`, `SelectableGrid`, `StickyActionBar`.
- Estados: loading → grade 6 skeletons; vazio → modelo 12; erro → `ErrorState`; offline → cache (remover desabilitado); sucesso remover → toast "3 novelas removidas" + "Desfazer".
- Interações e navegação: card → ESP-13; long-press → entra em edição; remoção em lote otimista.
- Dados (endpoints + tipos): `GET /me/list?sort=recent|alpha|progress&cursor= → Page<NovelaSummary & {savedAt; progress?: ContinueWatching; newEpisodes}>`; `DELETE /me/list {novelaIds: ID[]}` (lote); `POST /me/list/:novelaId` (desfazer).
- Critérios de aceite: estado vazio fiel ao modelo 12 (com ícone de Seguindo = coração); ordenação na URL; desfazer restaura posição.

### ESP-19 — Histórico / Continuar assistindo
- Rota: `/perfil/historico`
- Modelo de referência: derivada (`NovelaCard (continue)` do modelo 04).
- Objetivo: retomar e gerenciar o que foi assistido.
- Layout (de cima p/ baixo): header ← · título "Histórico" · seção **Continuar assistindo** (lista vertical de `NovelaCard (continue)` largos: thumb 16:9 com barra, novela, "Ep. 03 · faltam 1 min", play) · seção **Assistidos** agrupada por data ("Hoje", "Ontem", "Dezembro") com `EpisodeRow` compacto (thumb, novela, episódio, "Assistido" com check verde) · menu `⋯` no topo: "Limpar histórico" (confirmação nomeada "Limpar todo o histórico? Isso também zera o Continuar assistindo.") · `BottomNav`.
- Componentes usados: `NovelaCard (continue)`, `EpisodeRow` (compact), `SectionHeader`, `Modal (confirm)`, `SwipeToDelete` (mobile) / botão "✕" (desktop).
- Estados: loading → 3 cards + 6 linhas skeleton; vazio → `EmptyState` "Nada por aqui ainda" + "Começar a assistir" (→ ESP-09); erro → `ErrorState`; offline → cache; sucesso limpar → toast "Histórico limpo".
- Interações e navegação: play → ESP-14 na posição; item → ESP-13; remover item individual otimista.
- Dados (endpoints + tipos): `GET /me/continue-watching → Page<ContinueWatching>`; `GET /me/history?cursor= → Page<{episode: EpisodeSummary; novela: NovelaSummary; watchedAt; completed}>`; `DELETE /me/history/:episodeId`; `DELETE /me/history` (tudo).
- Critérios de aceite: limpar exige confirmação; remover item some do Continuar no Início (invalidação de cache cruzada).

### ESP-20 — Perfil próprio
- Rota: `/perfil`
- Modelo de referência: derivada (lista de atalhos no estilo do modelo 13 Configurações).
- Objetivo: hub da conta do espectador e porta de entrada do Studio.
- Layout (de cima p/ baixo): `AppHeader` · avatar 88px com botão lápis (editar → ver SOC/Configurações › Editar perfil) · nome · "@mariana" · bio curta · `StatRow` "24 seguindo · 3 seguidores · 12 na lista" · **Card Studio**: se `creator.status='none'` → card com gradiente roxo "Tem uma história na cabeça?" + "Crie sua novela com IA" + botão "Começar a criar" (→ STU onboarding); se `'onboarding'` → "Continuar cadastro de criador (etapa 2/3)"; se `'active'` → botão "Ir para o Studio" + mini stats (views 7 dias). · **Atalhos** (`MenuList`, ícone + rótulo + contador/chevron): Minha lista (`Bookmark`, 12) → ESP-18 · Histórico (`History`) → ESP-19 · Compras (`ShoppingCart`) → ver SOC · Mensagens (`MessageCircle`, badge não lidas) → ver SOC · Notificações (`Bell`) → ver SOC · Configurações (`Settings`) → ver SOC · Ajuda (`CircleHelp`) → `/ajuda` · "Sair da conta" em rosa (confirmação) · versão do app no rodapé · `BottomNav` (Perfil ativo).
- Componentes usados: `Avatar` (editable), `StatRow`, `StudioPromoCard`, `MenuList`/`MenuItem`, `Badge`, `Modal (confirm)`, `BottomNav`.
- Estados: loading → avatar + linhas skeleton; erro → `ErrorState`; offline → cache, "Sair" funciona; visitante → tela "Entre na TRAMA" com Entrar/Criar conta e atalhos limitados (Ajuda, Configurações de reprodução).
- Interações e navegação: stats "seguindo"/"seguidores" → lista (sheet) de usuários/criadores → ESP-16/ESP-21; "Ver perfil público" (link) → ESP-21 com o próprio handle; "Sair" → `POST /auth/logout`, limpa cache do Query e vai para ESP-03.
- Dados (endpoints + tipos): `GET /me → Me` (já inclui `stats`); `GET /users/:id/followers|following?cursor= → Page<User>`; BFF `POST /api/auth/logout`; criador: `GET /creator/dashboard?period=7d` (plano 05).
- Critérios de aceite: card do Studio muda conforme `creator.status`; card do Studio oculto para contas < 18 (criador precisa ser maior de idade — STU-03); badges de não lidas atualizam via `realtime` (ver SOC); logout limpa todo estado sensível (Query cache, Zustand, IndexedDB).

### ESP-21 — Perfil público de outro usuário
- Rota: `/u/[username]` (se o usuário é criador, redireciona 308 para `/c/[creatorHandle]`)
- Modelo de referência: derivada.
- Objetivo: ver um espectador (vindo de comentários/seguidores) e segui-lo.
- Layout (de cima p/ baixo): header ← + `⋯` (Compartilhar, Bloquear, Denunciar → ver SOC) · avatar 88px · nome · "@joao" · bio · `StatRow` (seguindo, seguidores) · `FollowButton` · seção **Lista pública** (grade `NovelaCard (poster)`, só se `publicList=true`; senão "A lista de @joao é privada" com ícone `Lock`) · seção **Novelas que segue** (carrossel, se público).
- Componentes usados: `Avatar`, `StatRow`, `FollowButton`, `PosterGrid`, `Shelf`, `EmptyState`.
- Estados: loading → skeleton; vazio → "@joao ainda não salvou novelas"; erro/404 → "Perfil não encontrado"; bloqueado → "Você bloqueou @joao" + "Desbloquear"; offline → cache.
- Interações e navegação: novela → ESP-13; Seguir otimista; próprio handle → mostra versão pública com botão "Editar perfil".
- Dados (endpoints + tipos): `GET /users/:username → User & {viewer}`; `GET /users/:username/list?cursor= → Page<NovelaSummary>` (403 se privada); `GET /users/:username/following?type=novelas`; `POST`/`DELETE /users/:id/follow`; bloquear: `POST /users/:id/block`.
- Critérios de aceite: respeita privacidade da lista; redireciona criadores para o canal; Seguir funciona.

### ESP-22 — Banner e preferências de cookies *(nova — revisão cruzada, P0 LGPD)*
- Rota: sem rota própria — `CookieBanner` montado no layout raiz (todas as rotas, inclusive públicas); reabrível em `/configuracoes/privacidade-dados#cookies` (SOC-42), no rodapé "Gerenciar cookies" do desktop e na página pública `/cookies`.
- Modelo de referência: derivada (tokens do 01; sem modelo visual).
- Objetivo: obter consentimento livre e informado para cookies não essenciais, com "Rejeitar" tão fácil quanto "Aceitar" (LGPD art. 7º/8º; guia ANPD de cookies).
- Layout (de cima p/ baixo): mobile — painel inferior não modal acima da `BottomNav` (fundo `surface-2`, raio 16 no topo); desktop ≥1024 — card 420px no canto inferior esquerdo. Título "Sua privacidade" · texto "Usamos cookies essenciais para o app funcionar. Com sua permissão, também usamos cookies de **medição** e de **personalização**." + link "Política de cookies" · linha com 3 botões **de mesmo tamanho e mesma variante** (`secondary`): "Rejeitar opcionais" · "Personalizar" · "Aceitar todos". "Personalizar" abre `BottomSheet` com `ToggleRow`s: Essenciais (ligado, desabilitado, "Sempre ativos") · Medição de uso · Personalização · Marketing (cada um com 1 linha explicando a finalidade) + botão "Salvar escolhas".
- Componentes usados: `CookieBanner` (novo), `BottomSheet`, `ToggleRow`, `Button`, `Link`.
- Estados:
  - loading: n/a — o servidor lê o cookie `trama_consent` e decide se renderiza (sem flash).
  - vazio (sem escolha registrada ou versão da política mudou): banner visível.
  - erro: falha ao registrar no backend → escolha vale localmente e é reenviada na próxima carga (sem mensagem ao usuário).
  - offline: salva localmente.
  - sucesso: banner some com transição de opacidade; toast "Preferências salvas" só quando feito pelo painel.
  - conta < 18: categoria Marketing não aparece e Personalização fica desligada sem opção (estudo legal §2.3).
- Interações e navegação: nenhum script não essencial (analytics, pixels, replays) carrega antes da escolha — gate em `consentStore` (02 §9.5) usado pelo loader de scripts; o banner não bloqueia a navegação nem cobre controles do player (no player fica recolhido em uma barra de 1 linha "Cookies: escolher"); escolha vale até mudar a versão da política (`policyVersion`) ou por 12 meses; ao logar, a escolha anônima é associada à conta.
- Dados (endpoints + tipos): cookie first-party `trama_consent = {v, analytics, personalization, marketing, ts}`; `GET /legal/cookies → {version, html}`; `POST /consents {deviceId, policyVersion, choices: {analytics, personalization, marketing}}` (anônimo ou logado; adicionado ao 02 §7.17); logado: `GET /me/consents`.
- Critérios de aceite: "Rejeitar opcionais" e "Aceitar todos" com o mesmo peso visual (mesma variante, tamanho e linha); teste Playwright garante zero requisições a domínios de terceiros antes da escolha; banner navegável por teclado, região com `aria-label="Aviso de cookies"`, sem roubar foco; reabrível a qualquer momento.

### ESP-23 — Verificação de idade e conta de menor *(nova — revisão cruzada, P0 ECA Digital)*
- Rota: `/cadastro/idade` (resultado da política de idade após ESP-04) · `/cadastro/responsavel` (vínculo do responsável; só com flag `guardianFlowEnabled`).
- Modelo de referência: derivada (padrão de ESP-05: ilustração de linha + título + texto + ação).
- Objetivo: aplicar a política de idade definida pelo backend sem fixar regra de negócio no front.
- Layout (de cima p/ baixo), por estado vindo da resposta do cadastro:
  - **(a) Abaixo da idade mínima** (`AGE_BELOW_MINIMUM`): ilustração · "Ainda não dá para criar sua conta" · "A TRAMA é para quem tem {minAge} anos ou mais." · link "Por que pedimos sua idade?" (abre `LegalSheet`) · botão "Voltar ao início" (segue como visitante; nada do formulário é guardado).
  - **(b) Vínculo do responsável** (`accountStatus='pending_guardian'`, flag ligada): título "Falta só uma pessoa" · texto curto, linguagem simples, explicando que o responsável vai receber um e-mail e poderá ver o tempo de uso, aprovar compras e mudar a privacidade · campo **E-mail do responsável** · botão "Enviar convite" → estado "Aguardando seu responsável" com e-mail mascarado, "Reenviar" (60 s) e "Trocar e-mail". Enquanto pendente, a conta só navega como visitante.
  - **(c) 16–17 anos** (`ageBand='16_17'`): "Sua conta tem proteções extras" · lista com ícones: perfil privado por padrão · mensagens só de quem você segue · sem anúncios nem recomendações com base em perfil · compras conforme a regra da plataforma (`purchaseBlocked`) · botão "Continuar" → ESP-08.
  - **(d) Aferição adicional** (`ageAssurance.required=true`): `AgeAssuranceFlow` plugável — tela de consentimento específico ("Vamos estimar sua idade por uma selfie. A imagem é usada só para isso e apagada em seguida.") com `ConsentCheckbox` próprio e botão "Começar"; alternativa "Prefiro enviar um documento"; abre o provedor (iframe/webview) e volta com o resultado.
- Componentes usados: `AppHeader (focus)`, `LineIllustration`, `Input`, `Button`, `InfoCallout (info)`, `ConsentCheckbox`, `AgeAssuranceFlow` (novo), `LegalSheet`.
- Estados: loading → botão com spinner; erro de rede → toast com "Tentar de novo"; 409 convite já enviado → mostra estado "Aguardando"; offline → ações desabilitadas; sucesso (responsável aceitou, via realtime/polling 30 s) → toast "Tudo certo! Sua conta foi liberada." → ESP-08.
- Interações e navegação: nenhuma idade fixada no código — `GET /config` define `minAge`, `guardianFlowEnabled`, `guardianMinAge`; a data de nascimento não pode ser alterada pelo usuário depois; "Por que pedimos?" explica a finalidade (LGPD art. 14).
- Dados (endpoints + tipos): `GET /config → {signup: {minAge, guardianFlowEnabled, guardianMinAge}, ageAssurance: {provider, required}}`; `POST /auth/register` → 403 `AGE_BELOW_MINIMUM` (sem criar conta) ou `Me` com `ageBand`, `accountStatus`, `protections`; `POST /me/guardian-invite {guardianEmail}` → `{status:'sent', expiresAt}`; `GET /me/guardian-link` → `{status:'pending'|'active'|'revoked', guardianEmailMasked}`; `POST /me/age-assurance/sessions` → `{url, sessionId}`; `GET /me/age-assurance/sessions/:id` (todos adicionados ao 02 §7.17).
- Critérios de aceite: com `minAge=16` (padrão) um cadastro com 15 anos não cria conta nem guarda dados; com flag desligada o estado (b) nunca aparece; textos voltados ao menor em linguagem simples (frases curtas, sem jargão); consentimento biométrico separado e explícito antes de qualquer captura; todo o fluxo navegável por teclado.

### ESP-24 — Aviso de classificação (AgeGate de conteúdo) *(nova — revisão cruzada, P0 ClassInd/ECA Digital)*
- Rota: sem rota própria — `BottomSheet`/`Modal` sobre ESP-13 e ESP-14, controlado por `Novela.viewer.ageGate` e pelo erro 403 `AGE_RESTRICTED` do playback.
- Modelo de referência: derivada.
- Objetivo: impedir que contas abaixo da faixa (ou visitantes sem idade aferida) assistam conteúdo inadequado, sem decidir a política no front.
- Layout (de cima p/ baixo): `RatingBadge` grande (ex.: "16") · descritores ("Violência · Drogas") · texto por variante:
  - `blocked` (conta menor que a faixa): "Esta novela não é indicada para a sua idade." · botão "Ver novelas para você" (→ ESP-09) · link "Voltar".
  - `login_required` (visitante): "Para assistir, entre na sua conta." · "Entrar" / "Criar conta" (→ ESP-03/04 com `next`).
  - `assurance_required`: "Precisamos confirmar sua idade para liberar este conteúdo." · botão "Confirmar idade" → `AgeAssuranceFlow` (ESP-23 d).
  - `warn` (adulto, conteúdo 18): "Conteúdo não recomendado para menores de 18 anos." · "Continuar" (registra ciência por sessão) · "Voltar".
- Componentes usados: `AgeGate` (novo), `RatingBadge`, `BottomSheet`, `Button`, `AgeAssuranceFlow`.
- Estados: loading n/a (dado já vem na novela); erro ao registrar ciência → segue mesmo assim e reenvia; offline → variantes que exigem ação de rede mostram botão desabilitado.
- Interações e navegação: o player nunca chama `POST /episodes/:id/playback` enquanto `ageGate ∉ {'none'}` não for resolvido; capas de conteúdo 16/18 em rails já vêm filtradas pelo backend para menores e visitantes; nenhuma autodeclaração ("Tenho 18 anos") como único mecanismo.
- Dados (endpoints + tipos): `Novela.viewer.ageGate: 'none'|'warn'|'login_required'|'assurance_required'|'blocked'` (adicionado ao 02 §6.1); `POST /novelas/:id/age-ack` (ciência em `warn`); `PlaybackInfo` 403 `AGE_RESTRICTED`.
- Critérios de aceite: com conta de 16 anos mock, novela 18 mostra `blocked` e nenhuma requisição de playback é feita; visitante em novela 16/18 cai em `login_required`; leitor de tela lê a faixa por extenso ("Não recomendado para menores de 16 anos").

### ESP-25 — Verificar e-mail *(nova — rota do 02 sem spec)*
- Rota: `/verificar-email?token=`
- Modelo de referência: derivada (padrão de ESP-06/07).
- Objetivo: confirmar o e-mail a partir do link enviado no cadastro ou na troca de e-mail (SOC-27).
- Layout (de cima p/ baixo): `AppHeader (focus)` · `LineIllustration` (`mail-check`) · título por estado · texto · botão.
- Componentes usados: `AppHeader (focus)`, `LineIllustration`, `Button`, `Spinner`, `ErrorState`.
- Estados: loading → "Confirmando seu e-mail…" com `Spinner`; sucesso → "E-mail confirmado!" + "Continuar" (→ `next` ou ESP-09); token expirado/ inválido → "Este link expirou" + "Enviar novo link" (logado) ou "Entrar" (visitante); já verificado → mesma tela de sucesso; offline → `ErrorState` com "Tentar de novo".
- Interações e navegação: a verificação roda uma vez ao abrir (sem clique); "Enviar novo link" com contagem de 60 s (`CountdownButton`).
- Dados (endpoints + tipos): `POST /auth/email/verify {token}` → `Me`; `POST /auth/email/resend` (a confirmar — 06 §7).
- Critérios de aceite: token nunca exibido nem registrado em analytics; obrigatoriedade de verificação antes de comprar/comentar segue o backend (06 §7).

### ESP-26 — Página offline *(nova — rota do 02 sem spec)*
- Rota: `/offline` (fallback de navegação servido pelo service worker; precache)
- Modelo de referência: derivada (`EmptyState` ilustrado do modelo 12).
- Objetivo: evitar a página de erro do navegador quando a rota pedida não está em cache.
- Layout (de cima p/ baixo): `Logo` · ilustração "sem conexão" · "Você está offline" · "Assim que a conexão voltar, recarregamos para você." · botão "Tentar de novo" · atalhos para páginas já em cache ("Minha lista", "Continuar assistindo") quando existirem.
- Componentes usados: `Logo`, `EmptyState (illustrated)`, `Button`.
- Estados: único estado estático; ao detectar `online`, recarrega a rota original automaticamente.
- Interações e navegação: "Tentar de novo" → `location.reload()`.
- Dados (endpoints + tipos): nenhum (HTML estático no precache).
- Critérios de aceite: abre sem rede em modo avião; sem dependência de JS para o conteúdo principal.

---

## 2. Componentes compartilhados de overlay (usados por várias telas)
- **AuthGateSheet** (derivado): bottom sheet com logo, frase contextual ("Entre para salvar na sua lista"), "Criar conta" (primário), "Entrar" (outline), "Agora não". Salva `pendingIntent` e executa após login.
- **ShareSheet**: Web Share nativo quando existir; fallback com Copiar link, WhatsApp, X, Instagram Stories (link). Links com UTM `?ref=share`.
- **PaywallModal / CommentsSheet / Report / Chat / Notificações / Configurações**: **ver SOC**.

---

## 3. Jornada do espectador

```mermaid
flowchart TD
  A([Primeiro acesso]) --> B[ESP-01 Splash]
  B -->|onboarding não visto| C[ESP-02 Onboarding 3 slides]
  B -->|logado, onboarding ok| H
  B -->|logado, sem gêneros| G
  C -->|Pular| H
  C -->|Já tenho conta| L[ESP-03 Login]
  C -->|Começar| D[ESP-04 Cadastro]
  L -->|Esqueceu a senha?| FS[ESP-05 Esqueceu] --> FE[ESP-06 E-mail enviado] -.link do e-mail.-> FR[ESP-07 Redefinir] --> H
  L -->|sucesso| H
  D -->|idade abaixo do mínimo / menor| AG[ESP-23 Verificação de idade]
  AG -->|16–17: proteções| G
  D -->|conta criada| G[ESP-08 Gêneros favoritos + criadores sugeridos]
  G --> H[ESP-09 Início]
  H --> DS[ESP-10 Descobrir] --> N
  H --> SR[ESP-11 Busca] --> N
  H -->|Continuar assistindo| P
  H --> N[ESP-13 Página da novela]
  N -->|classificação acima da faixa| AGT[ESP-24 AgeGate]
  N -->|Assistir / episódio livre| P[ESP-14 Player]
  N -->|episódio com cadeado| PW
  P -->|swipe/autoplay chega em episódio bloqueado| PW{{Paywall — ver SOC}}
  PW -->|Agora não| N
  PW -->|Desbloquear| PG[[Pagamento Pix/Cartão — plano 04]]
  PG -->|aprovado| PA[[Pagamento aprovado — plano 04]]
  PA -->|Assistir agora| P
  PG -->|falhou/cancelou| PW
  P -->|fim da novela| N
  N --> CR[ESP-16 Canal do criador]
  N --> CH[ESP-15 Personagem]
  H --> SG[ESP-17 Seguindo]
  H --> PF[ESP-20 Perfil] --> ML[ESP-18 Minha lista]
  PF --> HI[ESP-19 Histórico]
  PF -->|Começar a criar| ST[[TRAMA Studio — plano 05]]
```

---

## 4. Componentes novos que o design system (plano 01) precisa ter

> **Revisão cruzada (06 §2):** nomes alinhados ao 01. Componentes deste plano que eram sinônimos de componentes do 01 foram renomeados no texto (ex.: `PosterCard` → `NovelaCard (poster)`, `AuthHeader` → `AppHeader (focus)`, `ChipRow` → `FilterChips`, `SegmentedControl` → `Tabs (segmented)`); os realmente novos foram incluídos no 01 §4.7/§9.

| Componente | Uso | Notas |
|---|---|---|
| `Logo` (hero, header, compact) | Splash, headers | SVG inline com triângulo play roxo no "A" |
| `SplashBackground`, `ProgressBar` | ESP-01 | barra gradiente roxo 4px |
| `OnboardingCarousel`, `PaginationDots` | ESP-02, hero | dots 8px, ativo roxo |
| `AppHeader (focus)` | auth | ← + logo centralizado |
| `SocialAuthButton` (google, apple) | ESP-03/04 | outline 52px |
| `Input`, `Input (password)`, `PasswordStrength`, `DateField`, `Checkbox`, `InfoCallout (danger)` | forms | rótulo acima, ícone à esquerda |
| `LineIllustration` (mail-key, mail-check, lock) | auth | traço roxo 2px |
| `CountdownButton` | ESP-06 | |
| `Stepper` | ESP-08 | "1 de 2" |
| `CategoryTile (selectable)` / `CategoryTile` / `CategoryHero` | ESP-08/10/12 | gradiente por `Genre.color` + arte |
| `AppHeader`, `BottomNav`, `SideNav` | app | sino com ponto rosa |
| `Chip`, `FilterChips`, `Tabs (segmented)`, `Tabs` (sticky) | várias | chip ativo roxo cheio |
| `NovelaCard (hero)` | ESP-09 | autoplay pausável |
| `Shelf` + `SectionHeader` ("Ver tudo") | ESP-09 | scroll-snap |
| `NovelaCard (poster)` (2:3; progress, badge, rank) + `RankNumber` + `PosterGrid` | várias | |
| `NovelaCard (list)` (horizontal com play circular) | ESP-10/11/15 | modelo 05 |
| `NovelaCard (continue)` | ESP-09/19 | barra + play circular |
| `EpisodeCard`, `EpisodeFeedCard`, `EpisodeRow` (free/locked/watched/progress/new) | ESP-09/13/17/19 | cadeado roxo |
| `StatusBadge`, `RatingBadge` (L/6/10/12/14/16/18 com cores oficiais + descritores), `AiBadge` (pill + ícone `Sparkles`), `VerifiedBadge`, `RoleBadge`, `Badge` (contador) | várias | |
| `NovelaHeader`, `IconAction`, `FollowButton`, `SaveButton`, `LikeButton` | ESP-13/14/16 | estados otimistas |
| `OfferBanner` | ESP-13 | atalho para paywall |
| `ExpandableText`, `HighlightText` | Sobre, busca | |
| `CharacterAvatar`, `CharacterRow`, `CharacterHero`, `Gallery`, `Lightbox` | ESP-13/15 | |
| `CreatorMini`, `CreatorCard`, `CreatorRow` | várias | |
| `ProfileBanner`, `Avatar` (sizes, editable), `StatRow`, `LinkList` | ESP-16/20/21 | |
| `SearchBar` (trigger e input), `RecentSearchList` | ESP-10/11 | |
| `SectionHeader` (Hoje/Ontem) | ESP-17/19 | |
| `MenuList`/`MenuItem`, `StudioPromoCard` | ESP-20 | |
| `SelectSheet`, `SelectableGrid`, `StickyActionBar`, `Modal (confirm)`, `SwipeToDelete` | listas | |
| `VerticalPlayer`, `PlayerFeed`, `PlayerTopBar`, `ActionRail`, `DoubleTapHeart`, `Scrubber`, `EpisodeGridSheet`, `UpNextCard`, `LockedSlide`, `PlayerSettingsSheet`, `CaptionsOverlay` | ESP-14 | controles sobre degradê, alvos ≥44px |
| `AuthGateSheet`, `ShareSheet` | overlays | |
| `CookieBanner`, `ConsentCheckbox`, `AgeGate`, `AgeAssuranceFlow` | ESP-04/22/23/24 | novos (revisão cruzada) |
| `EmptyState` (simple, illustrated), `ErrorState`, `ErrorState (inline)`, `OfflineBanner`, `Skeleton` (card, poster, row, hero, chip) com shimmer | todos | padrão do modelo 04 / 12 |

---

## 5. Pendências / decisões para alinhar
1. Nomes de gênero: modelo 05 usa "Humor" nos chips e "Comédia" nos tiles — **proposta**: unificar como "Comédia" (slug `comedia`), mantendo a cor rosa.
2. Preço por episódio vs. temporada e ordem de desbloqueio (pular episódios?) — definido no plano 04.
3. Classificação indicativa: **resolvido na revisão cruzada** — o front só renderiza `viewer.ageGate` vindo do backend (ESP-24); a política (bloquear × avisar por faixa) é do backend/jurídico (06 §6).
5. Idade mínima de cadastro e vínculo de responsável: **decisão de negócio pendente** (06 §6, PD1). O front lê `config.signup.minAge` (padrão conservador 16) e `guardianFlowEnabled` (padrão desligado).
4. Download offline de episódios: fora do MVP.
