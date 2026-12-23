# TRAMA — 06 · Revisão cruzada dos planos de frontend

> Escopo: consistência entre `01-design-system`, `02-arquitetura`, `03-espectador`, `04-social-monetizacao` e `05-studio`, e cobertura dos estudos `estudo/01-mercado-microdrama` e `estudo/02-requisitos-legais-br`.
> Regras de autoridade aplicadas: **02** decide rotas, endpoints, tipos e stores · **01** decide nomes de componentes e tokens · **03/04/05** decidem o comportamento de cada tela.
> Data: 17/12/2026.

## 0. Resumo

| Item | Quantidade |
|---|---|
| Divergências encontradas e resolvidas | **65** (rotas 28 · endpoints 15 · tipos 9 · componentes 6 · ícones/navegação 3 · regras de paywall/monetização 4) |
| Telas novas criadas | **15**: ESP-22 a ESP-26, SOC-39 a SOC-46, STU-29 e STU-30 |
| Itens legais P0 cobertos | 26 (ver §4) |
| Decisões de produto pendentes | 12 (ver §6) |
| Perguntas ao backend (deduplicadas) | 58 (ver §7) |
| Arquivos alterados | 01, 02, 03, 04, 05 (edições pontuais) + este 06 |

Como ler os planos depois desta revisão:
- Os blocos de tipos próprios de 03 §0.3, 04 §0.2 e 05 §0.2 viraram **tabelas de mapeamento** para os contratos do 02 §6 e §6.1. Não há mais dois contratos para a mesma entidade.
- Rotas novas estão no **02 §3.6**, tipos novos no **02 §6.1**, endpoints novos no **02 §7.17** e o novo `consentStore` no 02 §9.5. Tudo que entrou no 02 está marcado como "a confirmar com o backend".
- Componentes novos estão no **01 §4.6** (domínio) e no **01 §4.7** (conformidade legal).

---

## 1. Divergências → resolução → arquivos alterados

### 1.1 Rotas
| # | Divergência | Resolução | Arquivos |
|---|---|---|---|
| V01 | ESP-08 usava `/onboarding/generos`, mas o 02 define `/generos` (grupo `(onboarding)`) | Adotado `/generos`; grupo `(onboarding)` incluído na tabela de grupos do 03 | 03 |
| V02 | ESP-06 tinha `/esqueci-senha/enviado`, rota inexistente no 02 | Virou estado `enviado` da rota `/esqueci-senha` | 03 |
| V03 | ESP-12 usava `/genero/[slug]`, mas o 02 define `/categoria/[slug]` | Adotado `/categoria/[slug]`; a ordenação `avaliadas` virou `mais-vistas` (o 02 não tem nota de avaliação) | 03 |
| V04 | ESP-13 trocava de aba com `?aba=`, mas o 02 usa as sub-rotas `/sobre` e `/relacionados` | Adotadas as sub-rotas (layout compartilhado com abas) | 03 |
| V05 | ESP-14 usava `/assistir/[slug]/[episodeNumber]`, mas o 02 usa `[episodio]` com código `t1e04` | Adotado o código `t1e04` | 03 |
| V06 | ESP-15 usava `/personagem/[id]`, mas o 02 usa `[slug]` e um sheet interceptado | Adotado `[slug]`; o sheet `@modal` foi documentado | 03 |
| V07 | ESP-16 usava `?aba=sobre`, mas o 02 usa `/c/[handle]/sobre` | Adotada a sub-rota | 03 |
| V08 | ESP-18 usava `/perfil/lista`, mas o 02 usa `/minha-lista` | Adotado `/minha-lista` | 03 |
| V09 | ESP-21 usava `/u/[handle]`; a busca tinha `aba=criadores` | Adotados `/u/[username]` e `?tipo=novelas\|personagens\|canais&genero=` | 03 |
| V10 | ESP-19 tinha `/perfil/historico`, que não estava no 02 | Rota incluída no 02 | 02 |
| V11 | Mensagens usavam `/mensagens*`, mas o 02 usa `/inbox*` | Adotados `/inbox`, `/inbox/novo?para=` e `/inbox/[conversationId]` | 04 |
| V12 | O paywall era um modal global com `?paywall=`, mas o 02 usa a rota interceptada `/novela/[slug]/desbloquear?ep=` | Adotada a rota interceptada, com `paywallStore` fazendo `router.push`; `pendingIntent` mantido | 04 |
| V13 | O pagamento usava `/pagamento?oferta=` e `/pagamento/[paymentId]/…` (sem checkout), mas o 02 usa `/pagamento/[checkoutId]` | O checkout passa a ser criado no CTA do paywall (`POST /checkouts`); `/processando` foi incluída no 02 | 04, 02 |
| V14 | Compras ficavam em `/configuracoes/compras[/id]`, mas o 02 usa `/compras[/id]` | Adotado `/compras` | 04 |
| V15 | `/configuracoes/perfil` e `/configuracoes/metodos-de-pagamento` divergiam do 02 | Adotados `/perfil/editar` e `/configuracoes/metodos-pagamento` | 04 |
| V16 | Documentos legais em `/legal/...`, mas o 02 usa `/termos` e `/privacidade` | Adotadas rotas raiz; `/termos-de-compra`, `/termos-do-criador`, `/diretrizes`, `/politica-de-ia` e `/cookies` foram incluídas no 02 | 04, 02 |
| V17 | Comentários com deep link `?sheet=comentarios`, mas o 02 usa `/assistir/[slug]/[episodio]/comentarios` | Adotada a rota `@sheet` interceptada | 04 |
| V18 | Compartilhar era um sheet sem rota, mas o 02 usa `/compartilhar/[tipo]/[id]` | Adotada a rota (com Web Share nativo antes) | 04 |
| V19 | Os tipos de denúncia não incluíam `canal`; `/denunciar/enviada` não estava no 02 | `canal` incluído; `/denunciar/enviada?protocolo=` incluída no 02 | 04, 02 |
| V20 | Os deep links das notificações estavam vagos ("player do ep. (ver ESP)") | A tabela de SOC-05 agora aponta para rotas concretas do 02, com 7 tipos novos | 04 |
| V21 | `/premium` não existia no 02 | Incluída no 02 §3.6, atrás da flag `premium` (desligada) | 02, 04 |
| V22 | STU-14 usava `/studio/publicar` como formulário; no 02 é só atalho para `/studio/novelas/[novelaId]/episodios/novo` | O formulário ficou na rota do 02; `/studio/publicar` mostra só o bloco Destino e redireciona | 05 |
| V23 | STU-15 e STU-17 usavam `/studio/episodios/[id]/editar\|status` | Movidas para `/studio/novelas/[novelaId]/episodios/[episodioId][/status]`; `/status` incluída no 02 | 05, 02 |
| V24 | O analytics usava `?range=`, `/studio/analytics/novelas/[id]` e `/episodios/[id]` | Adotados `?periodo=`, `/studio/analytics/[novelaId]` e `/studio/analytics/[novelaId]/episodios/[episodioId]` (esta incluída no 02) | 05, 02 |
| V25 | STU-23 usava `/studio/ganhos/extrato`, mas o 02 usa `/studio/ganhos/historico` | Adotado `/studio/ganhos/historico?mes=`; descrição do 02 atualizada | 05, 02 |
| V26 | `/studio/comecar/concluido`, `/temporadas`, `/studio/mensagens`, `/studio/configuracoes[/recebimentos]` e `/studio/notificacoes` não estavam no 02 | Incluídas no 02 §3.6; `/studio/canal` continua sendo "editar canal" (STU-26 aponta para ela) | 02, 05 |
| V27 | STU-11 tratava personagens só como sheet, mas o 02 tem `/studio/novelas/[novelaId]/personagens` | Rota mantida (lista) + sheet `?personagem=` | 05 |
| V28 | O 02 mandava "Pular" do onboarding para `/cadastro`; ESP-02 manda para o Início como visitante | O comportamento do 03 prevalece; o 02 foi ajustado | 02 |

### 1.2 Endpoints
| # | Divergência | Resolução | Arquivos |
|---|---|---|---|
| V29 | Auth do 03: `oauth/:provider/start`, body de cadastro próprio, `GET /auth/password/reset/:token` | Adotados o BFF `/api/auth/*`, `POST /auth/social {idToken}` e `GET /auth/password/reset/validate?token=`; o cadastro passa a levar `termsVersion`, `privacyVersion` e `consents` | 03 |
| V30 | Follows genéricos: `POST /follows {type,id}` | Adotado um recurso por tipo: `/novelas/:id/follow`, `/channels/:id/follow` e `/users/:id/follow` | 03 |
| V31 | `/genres/:slug`, `/novelas?genre=` e `GET /episodes/:id/playback` (403) | Adotados `/categories/:slug/novelas` e `POST /episodes/:id/playback` (402 com `offers`) | 03 |
| V32 | `POST /me/list {novelaId}`, `/me/following/episodes`, `/creators/:handle`, `/characters/:id`, `/studio/summary` | Adotados `/me/list/:novelaId`, `/me/following/feed`, `/channels/:handle`, `/characters/:slug` e `/creator/dashboard` | 03 |
| V33 | `POST /comments` e `sort=relevant` | Adotados `POST /episodes/:id/comments` e `sort=top\|recent` | 04 |
| V34 | Chat: `?folder=` e `/me/unread-counts` | Adotados `?state=active\|request` e `/notifications/unread-count` | 04 |
| V35 | Notificações: `/:id/read`, `/read-all`, `?category=`, `/push/subscriptions` | Adotados `POST /notifications/read {ids\|all}`, `?group=` e `/me/push-subscriptions` | 04 |
| V36 | Pagamento sem checkout (`POST /payments {offerId}`, `/offers?novelaId=`) | Adotados `GET /novelas/:id/offers`, `POST /checkouts`, `POST /checkouts/:id/payments` e `GET /payments/:id` | 04 |
| V37 | `/purchases`, `/purchases/:id/receipt`, `/me/payment-methods` | Adotados `/me/purchases[/:id/receipt]` e `/me/cards` | 04 |
| V38 | Configurações: `/me/settings`, `/handles/availability`, `/me/blocked`, `/me/sessions`, `/me/email/change` | Adotados `PATCH /me`, `/me/preferences`, `/me/privacy`, `/auth/username-available`, `/me/blocks`, `/auth/sessions` e `PATCH /me/email` | 04 |
| V39 | Exclusão de conta via `POST /me/deletion` | Adotado `DELETE /me {password, confirmation:'EXCLUIR'}`; `/me/deletion-eligibility` incluído no 02 | 04, 02 |
| V40 | Studio inteiro com prefixo `/studio/*` nos endpoints (≈50 ocorrências) | Adotado o prefixo `/creator/*` do 02 | 05 |
| V41 | Monetização por temporada no 05 × por novela no 02 | Contrato por temporada (`/creator/seasons/:id/monetization`, `SeasonMonetization`) incluído no 02 | 05, 02 |
| V42 | Uploads com `kind`; `/catalog/genres` | Adotados `purpose` (lista do 02) e `/genres` | 05 |
| V43 | `PATCH /studio/episodes/reorder` e número de episódio editável (409) | Adotado `PUT /creator/seasons/:id/episodes/order`; o número fica somente leitura, derivado da posição (a confirmar, B19) | 05 |

### 1.3 Tipos e contratos
| # | Divergência | Resolução | Arquivos |
|---|---|---|---|
| V44 | 03, 04 e 05 tinham tipos próprios conflitando com o 02 (`NovelaCard`, `Creator`, `Settings`, `Channel`, `Monetization`…) | Substituídos por tabelas de mapeamento; o que faltava foi para o 02 §6.1 | 03, 04, 05, 02 |
| V45 | Dinheiro em `priceCents`, `BRLCents` e `Price` | Padronizado em `Money { amountCents, currency:'BRL' }` | 03, 04, 05 |
| V46 | `AgeRating` sem a faixa **6** | Faixa incluída (`L\|6\|10\|12\|14\|16\|18`) | 02, 03, 05, 01 |
| V47 | `Episode.access: free\|unlocked\|locked` | Adotados `access: free\|paid` + `viewer.locked` + `viewer.purchased` | 03 |
| V48 | `isAiGenerated` e `aiProduced`; formato `serie\|minisserie\|especial` | Adotados `aiGenerated` (+ `aiElements`) e `series\|miniseries\|single` | 03, 05 |
| V49 | `PaymentStatus approved/declined`, `Offer.badge`, `Entitlement.scope:'premium'`, `pix.qrCodeSvg` | Adotados `succeeded/failed`, `recommended`, `subscription` e `qrCodeBase64` (+ `receiverName`) | 04, 02 |
| V50 | `Comment.status: hidden_by_creator\|removed\|pending` | Adotados `hidden\|deleted`; `pending` incluído no 02 | 04, 02 |
| V51 | `Notification.category/deepLink` e tipos fora do 02 | Adotados `group/href`; tipos novos incluídos no 02 §6.1 | 04, 02 |
| V52 | `Channel.onboardingStep: 'profile'\|…` | Adotado `1\|2\|3\|'done'`; `kycStatus` entrou no `CreatorProfile` | 05, 02 |

### 1.4 Componentes, ícones e navegação
| # | Divergência | Resolução | Arquivos |
|---|---|---|---|
| V53 | ~60 sinônimos de componentes do 01, por exemplo: `PosterCard`, `ContinueCard`, `NovelaListCard`, `HeroCarousel`, `AuthHeader`, `StudioHeader`, `BottomNavStudio`, `ChipRow`, `SegmentedControl`, `SearchField`, `ConfirmDialog`, `NotificationCard`, `MessageBubble`, `DateSeparator`, `OfferOption`, `PaymentMethodOption`, `PlanOption`, `SummaryRows`, `SuccessHero`, `StatusChip`, `InfoNote`, `NoticeCard`, `SwitchRow`, `AvatarUpload`, `CoverUpload`, `VideoDropzone`, `EpisodeManageRow`, `ActionSheet`, `Dialog`/`Sheet` | Renomeados no texto para os nomes do 01 (`NovelaCard (poster/continue/list/hero)`, `AppHeader (focus/studio)`, `BottomNav (studio)`, `FilterChips`, `Tabs (segmented)`, `SearchBar`, `Modal (confirm)`, `NotificationItem`, `ChatBubble`, `DateDivider`, `RadioCard`, `PriceSummary`, `SuccessState`, `Badge`, `InfoCallout`, `ToggleRow`, `CoverPicker`, `UploadDropzone`, `EpisodeRow (studio)`, `BottomSheet`, `Modal`) | 03, 04, 05 |
| V54 | ~90 componentes compostos usados nos planos sem especificação no 01 (player, chat, Studio, gráficos, pagamento) | Inventário canônico criado no 01 §4.6 | 01 |
| V55 | Componentes legais inexistentes | `RatingBadge`, `AiBadge`, `CookieBanner`, `ConsentCheckbox`, `AgeGate`, `AgeAssuranceFlow`, `ProtocolCard` e `SellerInfo` criados no 01 §4.7 | 01 |
| V56 | O 02 chamava o paywall de `PaywallDialog`; o 01 usa `PaywallModal` | Adotado `PaywallModal` | 02 |
| V57 | O selo IA aparecia como "Feito com IA" (01) e como "Produzida com IA" (03/05) | Texto único: **"Produzida com IA"** | 01 |
| V58 | `SearchBar` trigger navegava para `/buscar`; a rota é `/busca` | Corrigido para `/busca` | 01 |
| V59 | Ícones em kebab-case no 04 (`play-square`, `circle-help`…) e nomes antigos no 03 (`Home`, `ShoppingBag`, `HelpCircle`) | Adotado o PascalCase do lucide (`SquarePlay`, `CircleHelp`, `House`, `ShoppingCart`); ícones novos listados no 01 §7 | 03, 04, 01 |
| V60 | O header de Minha lista tinha logo centralizado, contrariando a decisão 01 §6.2b | Adotado `AppHeader viewer-sub` | 03 |
| V61 | Splash com máximo de 2,5 s (03) × 1,5 s (02); flag de onboarding em `localStorage` × cookie no middleware | Adotados 1,5 s e o cookie `trama_seen_onboarding` | 03 |

### 1.5 Regras de paywall e monetização
| # | Divergência | Resolução | Arquivos |
|---|---|---|---|
| V62 | Premium dentro do paywall com preço fixo (R$ 19,90/199) — questão de negócio aberta | Premium atrás da flag `premium` (desligada); preços só de `GET /plans`; SOC-24 marcada como pendente (PD2) | 04 |
| V63 | Valores fixos no front: 3 episódios grátis, chips R$ 1,90/2,90/3,90, `feeRate`, retenção de "30 dias" | Tudo passa a vir de `pricing-rules` (`freeEpisodes`, `suggestedPrices`, `feePercent`) e `EarningsSummary` (`holdDays`, `holdReason`) | 05, 02 |
| V64 | O CTA do paywall só navegava, e o intent nascia no checkout; `purchaseBlocked` era genérico | O CTA cria o checkout; não há desbloqueio automático nem moeda virtual; `purchaseBlocked` passa a ser `age\|guardian_approval\|no_document`, com "Pedir ao responsável" | 04 |
| V65 | Rotas do 02 sem especificação: `/verificar-email`, `/offline` e `/configuracoes/sessoes` | Criadas ESP-25 e ESP-26; Sessões documentada em SOC-27 (rota própria) e incluída em SOC-25 | 03, 04 |

**Telas sem rota no 02 (caminho inverso):** todas as telas de 03/04/05 agora têm rota no 02 §3 ou §3.6, ou estão marcadas como overlay/estado sem rota: Splash, `CookieBanner` (ESP-22), `AgeGate` (ESP-24), STU-08 (sheet), STU-16 (menu) e SOC-13 (feedbacks).

---

## 2. Componentes — onde ficou cada coisa
- **Renomeados para o 01:** ver V53. Cada plano tem uma nota "Revisão cruzada (06 §2)" no topo da sua seção de componentes.
- **Novos de domínio:** 01 §4.6, agrupados em auth, vitrine, pessoas, ações, player, comentários/chat, pagamento, configurações e Studio.
- **Novos de conformidade:** 01 §4.7 — `RatingBadge`, `AiBadge`, `CookieBanner`, `ConsentCheckbox`, `AgeGate`, `AgeAssuranceFlow`, `ProtocolCard` e `SellerInfo`.
- **Assets:** selos oficiais `rating-*.svg` (incluindo a faixa 6) e a grafia "Pix" no 01 §8. **As cores e o desenho da faixa 6 precisam ser validados no manual ClassInd vigente** (não inventar).

## 3. Contratos
- Fonte única: 02 §6, mais o **02 §6.1**, que consolida os campos pedidos pelas telas, entre eles:
  - Classificação e menores: `contentDescriptors`, `AgeGate`, `ageBand`, `accountStatus`, `protections`.
  - Pagamento: `OffersEnvelope`, `Seller`, `Purchase.refund`, `Payout.e2eId`.
  - Monetização: `SeasonMonetization` e `PricingRules`.
  - Moderação: `ModerationDecision`, `Appeal` e `ModerationCase`.
- Endpoints novos: **02 §7.17**, agrupados por área e com a tela que os usa.
- Store novo: `consentStore` (02 §9.5).

---

## 4. Lacunas legais P0 (estudo legal §11) → onde foram cobertas

| Requisito P0 | Onde |
|---|---|
| Termos e políticas linkados; aceite desmarcado; consentimentos opcionais separados | ESP-04 (`ConsentCheckbox`, versões registradas) |
| Banner de cookies com "Rejeitar" de mesmo peso; nada não essencial antes da escolha | **ESP-22** (nova), `consentStore` (02), `CookieBanner` (01 §4.7) |
| Baixar dados, consentimentos, contato do DPO | **SOC-42** (nova); SOC-36 e SOC-38 apontam para ela |
| Excluir conta (prazo, reautenticação, exportar antes) | SOC-38 (ajustada) |
| CPF/Pix mascarados + reautenticação; consentimento biométrico separado | 05 §0.3, STU-03 (consentimento de biometria antes do KYC) |
| Data de nascimento + AgeGate + `AgeAssuranceFlow` plugável | ESP-04, **ESP-23** e **ESP-24** (novas) |
| Vínculo do responsável e Supervisão familiar (dependem da decisão sobre menores de 16) | **ESP-23 (b)** e **SOC-44** (novas, atrás da flag `guardianFlowEnabled`); "Pedir ao responsável" em SOC-14 |
| Sem publicidade ou recomendação perfilada para menores de 18; rótulo "Patrocinado" | 03 §0.2, ESP-09 (rails não perfilados), ESP-22 e SOC-42 (opcionais bloqueados para menores) |
| Sem loot box ou moeda virtual | 04 §5 regras 9–10 |
| `RatingBadge` oficial L/6/10/12/14/16/18 + descritores em card, página e player | 03 §0.2, ESP-13, ESP-14 (selo de abertura de 5 s), 01 §4.7 |
| Autoclassificação na criação da novela | **STU-29** (nova); STU-07 exige a classificação para criar |
| `AiBadge` em todo lugar + declarações no Studio | 03 §0.2, STU-07 (elementos de IA + 4 declarações obrigatórias), STU-02 |
| Identificação do fornecedor (CNPJ, "Quem vende") | SOC-15 (`SellerInfo`), **SOC-45** (nova, `/sobre`), recibo em SOC-22 |
| Preço final, resumo do que é recebido, parcelas com total | SOC-14, SOC-15 ("O que você recebe"), SOC-17 (parcela + total + CET) |
| Tela de aprovação com número do pedido + recibo | SOC-19 (`orderNumber`), SOC-22 |
| Reembolso self-service em 7 dias + aviso antes da compra | **SOC-39** (nova); aviso em SOC-14 e SOC-15 (`refundPolicy` do backend) |
| Regras de cancelamento de assinatura | SOC-24 (cancelamento em 2 toques; atrás da flag) |
| Pix: QR dinâmico, copia-e-cola, valor, nome do recebedor, contagem, "Gerar novo", status automático, logo oficial, grafia "Pix" | SOC-16 (ajustada), SOC-20, 01 §8 |
| Saque: confirmação do titular da chave, disponível × retido, comprovante com E2E ID, histórico | STU-03 (consulta DICT + confirmação), STU-21 (retido com motivo), STU-22 (comprovante E2E), STU-23 |
| Denúncia em todo conteúdo, motivos ampliados, protocolo, acompanhamento e versão sem login; canal de violação contra criança | SOC-07…12 (ajustadas: pública, motivos do backend, SaferNet/Disque 100, CVV 188), **SOC-40** e **SOC-43** (novas) |
| Notificação de direitos autorais / contranotificação | **SOC-41** e **STU-30** (novas) |
| Notificação de moderação com motivo + "Contestar" | **SOC-46** (nova), STU-17 (removido/restrito), STU-29, STU-30 |
| SAC com protocolo e atendimento humano | SOC-35 (`/ajuda/contato` com protocolo, opção humana, aceita visitante) |
| WCAG 2.2 AA | 01 §5.3 (já existia); critérios de aceite das telas novas incluem teclado e leitor de tela |
| Legendas em todos os episódios (P1, tratado como padrão) | 03 §0.2, ESP-14, STU-14 |
| Criador maior de idade para monetizar | 05 §0.3 (`creator.minAge`, padrão 18), STU-03 (`CREATOR_UNDERAGE`), ESP-20 (card oculto para menores) |

Itens P1 que ficam de fora desta rodada: "Como foi feita" (C2PA) — há espaço reservado no `AiBadge` — e o relatório de transparência — linha prevista em SOC-45, oculta até existir.

---

## 5. Estudo de mercado — padrões "adotar" (P1–P13) e antipadrões (X1–X10)

| Padrão | Status nos planos |
|---|---|
| P1 Player vertical com overlay | ESP-14 |
| P2 Autoplay do próximo em 5 s, sem cobrança automática | ESP-14 (card "Próximo" cancelável) + 04 §5 (paywall nunca no meio do vídeo; sem auto-unlock) |
| P3 Grade de episódios com estados (assistido, atual, bloqueado, comprado, preço) | ESP-14 `EpisodeGridSheet`; preço/comprado via `viewer.purchased` e `price` na consulta compacta |
| P4 3–5 episódios grátis definidos pelo criador | STU-12 (faixa do backend; número fica em PD3) |
| P5 Paywall contextual com cálculo de economia | SOC-14 (economia só com `compareAt` do servidor) |
| P6 Pix com QR, copia-e-cola e contagem | SOC-16 |
| P7 Continuar assistindo | ESP-09, ESP-19 |
| P8 Notificação de novo episódio com horário visível | SOC-05 (`episode_scheduled`), ESP-13 ("Próximo episódio em…") |
| P9 Feed vertical de descoberta (trailers/Ep. 1) separado do player | **Lacuna parcial**: ESP-10 é lista, não feed vertical → backlog B-01 (pós-MVP), sem spec |
| P10 Selo IA com espaço para C2PA | `AiBadge` (01 §4.7) |
| P11 Ganchos de fim de episódio | ESP-14 (UpNextCard + último slide) |
| P12 Analytics de retenção | STU-18…20 |
| P13 Preço do criador dentro de faixas | STU-12 (`pricing-rules`) |
| X1 Moedas · X2 auto-unlock · X3 cancelamento difícil · X4 sem marca "Comprado" · X5 sem biblioteca · X6 sem curadoria · X7 sem age gate | Evitados: SOC-14/§5, SOC-24, `viewer.purchased`, SOC-21/ESP-18, ESP-09 (editorial), ESP-24 |

### 5.1 Backlog pós-MVP (diferenciais do estudo — **sem spec detalhada**)
| ID | Item | Observação |
|---|---|---|
| B-01 | Feed vertical de descoberta (trailers e Ep. 1) | complementa P9 |
| B-02 | Votação no rumo da história (D2) | exige modelo de enquete por episódio |
| B-03 | Chat com personagens (D1) | IA conversacional por personagem; moderação e menores críticos |
| B-04 | Aba "Teorias" e comentários com tempo do vídeo (D3) | `timestampSec` já previsto no POST de comentário |
| B-05 | Estreia com hora marcada / sala ao vivo (D7) | `episode_scheduled` já existe |
| B-06 | Remix de novela (D4) | depende de licenciamento entre criadores |
| B-07 | "Como foi feita" + credencial C2PA (D5) | espaço reservado no `AiBadge` |
| B-08 | Comunicação de "preço justo" (D6) | copy e comparativo no paywall |
| B-09 | Gorjeta ao criador (D8) | nova oferta `kind:'tip'`; regras para menores |
| B-10 | Programa de indicação (D9) | sem recompensa aleatória |
| B-11 | Insights automáticos no Studio (D10) | em cima do analytics existente |
| B-12 | Desbloqueio automático opt-in · download offline · relatório de transparência | o auto-unlock só como opt-in explícito |

---

## 6. Decisões de produto pendentes (consolidadas)

Em todas elas o front já está preparado de forma conservadora e configurável pelo backend; nenhuma regra está fixada no código.

| ID | Decisão | Opções | Recomendação |
|---|---|---|---|
| PD1 | **Idade mínima e menores**: aceitar menores de 16? 16–17 podem comprar? Criadores menores? | (a) só 18+; (b) 16+ com proteções, sem vínculo; (c) 13+ com vínculo obrigatório do responsável para menores de 16 | **(b) no lançamento**: `minAge=16`, `guardianFlowEnabled=false`, compras de 16–17 bloqueadas (`purchaseBlocked:'age'`) até haver supervisão, Studio só para 18+. Avaliar (c) depois, com SOC-44 já especificada. Validar com jurídico (ECA Digital) |
| PD2 | **Assinatura Premium**: existe? Preço e período? | (a) fora do MVP; (b) só mensal; (c) mensal + anual; (d) com teste grátis | **(a)**: flag `premium` desligada; medir a compra avulsa primeiro. Se lançar, cancelamento em 2 toques e Pix Automático a avaliar |
| PD3 | **Episódios grátis por novela** | (a) número fixo da plataforma; (b) criador escolhe dentro de uma faixa; (c) livre | **(b)** com padrão sugerido de 3 (o estudo aponta 3–5) e faixa definida pelo backend |
| PD4 | **Taxa da plataforma** | percentual fixo; escalonado por volume; promocional para os primeiros criadores | Decisão do negócio; o front só exige que seja **publicada nos Termos do Criador** e mostra sempre "Você recebe" |
| PD5 | **Política de reembolso** | (a) 7 dias sem condição; (b) 7 dias se nenhum episódio comprado foi iniciado; (c) sem reembolso após o acesso | **(b)**, com validação jurídica (CDC art. 49 × conteúdo digital consumido); a retenção do saldo do criador acompanha essa janela + margem de chargeback |
| PD6 | **Tamanho da temporada e o que "Temporada completa" desbloqueia** | (a) todos os episódios da temporada; (b) só os bloqueados restantes, com preço proporcional | **(b)**, já adotado (exibe `episodeCount`); nº de episódios por temporada livre para o criador |
| PD7 | **Política de classificação no consumo** | bloquear × avisar, por faixa; visitante e conteúdo 16/18 | Menores: bloqueio acima da faixa. Visitante: login obrigatório para 16/18. Adulto: aviso em 18. Sem autodeclaração como único mecanismo |
| PD8 | **Quem vende** (merchant of record) | (a) TRAMA vende e repassa ao criador; (b) marketplace (criador vende) | **(a) no MVP**: um CNPJ no checkout e no recibo, emissão fiscal centralizada |
| PD9 | **Numeração de episódios** | derivada da posição × editável | **Derivada** (somente leitura no Studio); reordenar renumera |
| PD10 | **Verificação de e-mail obrigatória** | antes de comprar, de comentar, de enviar DM | Obrigatória para **comprar e enviar DM**; comentar permitido |
| PD11 | **Cupons e parcelamento no MVP** | ligar ou não | Cupons desligados (flag); parcelamento só acima do mínimo definido pelo backend (hoje irrelevante para tíquetes baixos) |
| PD12 | **Nomenclatura de gênero** "Humor" × "Comédia" | — | "Comédia" (slug `comedia`) |

---

## 7. Perguntas para o backend (deduplicadas de 02 §22, 03, 04 e 05)

**Autenticação e conta**
- B01 JWT (com JWKS para o middleware) ou token opaco? Vida útil e rotação de access/refresh?
- B02 Cookies emitidos pelo BFF do Next (proposta) ou pelo backend no domínio-pai? Domínios finais de web, API e CDN?
- B03 Login social no lançamento via `POST /auth/social {idToken}` (sem redirect OAuth)? `isNew` na resposta?
- B04 Regras de `username` e namespace comum entre usuário e canal? `scope=channel` em `/auth/username-available`?
- B05 `POST /auth/password/reset` pode devolver sessão (login automático) ou o BFF faz login depois?
- B06 Verificação de e-mail: `POST /auth/email/verify {token|code}` + `POST /auth/email/resend`; onde é exigida (PD10)?

**Idade, menores e consentimento**
- B07 `GET /config` com `signup.minAge`, `guardianFlowEnabled`, `guardianMinAge`, `creator.minAge` e `ageAssurance`? Erro `AGE_BELOW_MINIMUM` sem persistir dados?
- B08 `Me.ageBand`, `accountStatus` e `protections` calculados no servidor? `viewer.ageGate` por novela e filtro de rails para menores e visitantes?
- B09 Provedor de aferição de idade (estimativa facial/documento)? Sessão via `POST /me/age-assurance/sessions`?
- B10 Vínculo do responsável e aprovações de compra (`/guardian/*`): fluxo e quem paga a compra aprovada?
- B11 Registro de consentimentos (`POST /consents` anônimo + `/me/consents`) com versão da política e retenção?

**Catálogo, classificação e playback**
- B12 Identificador público de episódio `t1e04` e histórico de slugs com 301?
- B13 Teaser/trailer = episódio `isTeaser` grátis? Anexável no chat?
- B14 Questionário de autoclassificação (`/rating/questionnaire`, `/rating/compute`): matriz no backend? Lista de descritores? Moderação pode ajustar a faixa?
- B15 HLS: URL assinada, cookie de CDN ou token? Expiração? DRM?
- B16 Regra de contagem de view (`POST /episodes/:id/views {watchedSec}`) — limiar?
- B17 Legendas automáticas para todo episódio? Idiomas? Prazo de geração após o upload?
- B18 Busca: engine, tolerância a erro de digitação, sugestões; precisa de chave no cliente?
- B19 Numeração derivada da posição (PD9) e `next-number` por temporada?
- B20 `/home?genre=`: valores especiais "Novidades" e "Completas"? Rails não perfilados para menores?
- B21 `/channels/suggested?genreIds=` existe?

**Social, tempo real e moderação**
- B22 Tempo real: WebSocket, SSE ou serviço gerenciado? Autenticação por ticket, ordem e resync? Eventos `payment.updated`, `episode.status_changed`, `unread.updated`?
- B23 Escopo do chat (espectador↔criador, usuário↔usuário), anexos, recibos de leitura, "digitando", `DELETE /messages/:id` só para mim?
- B24 Comentários: filtro automático (`pending`), `timestampSec`, `hasSpoiler`, menções, resposta "como canal"?
- B25 Conta privada: o que fica oculto e se "Seguir" vira solicitação?
- B26 Web Push (VAPID) e quais tipos de notificação; os 8 novos `NotificationType`?
- B27 Denúncia anônima com `protocol`, consulta por protocolo + e-mail, proteção antiabuso, fila prioritária para segurança infantil (motivos via `/reports/reasons`)?
- B28 Direitos autorais: fluxo de notificação/contranotificação, prazos legais e dados do notificante expostos ao criador?
- B29 `ModerationDecision` e `Appeal` genéricos (comentário, mensagem, conta, episódio, novela, canal), prazo de contestação, revisão humana garantida?

**Pagamentos**
- B30 PSP escolhido (define SDK de tokenização, 3DS, CSP, Pix)?
- B31 Fluxo `POST /checkouts` → `POST /checkouts/:id/payments`; envelope de ofertas com `purchaseBlocked` e `refundPolicy`?
- B32 Pix: expiração, `receiverName`, QR dinâmico com valor, webhook → realtime?
- B33 Parcelamento (`/checkouts/:id/installments` com total e CET), cartões salvos (`POST /me/cards`), cupons (flag)?
- B34 Reembolso self-service (`POST /me/purchases/:id/refund`), elegibilidade calculada no servidor, efeito no entitlement e no saldo do criador (PD5)?
- B35 Recibo PDF/e-mail com razão social, CNPJ, endereço e `orderNumber`; nota fiscal?
- B36 Merchant of record e `Seller` no checkout (PD8); `GET /legal/company`?
- B37 Assinatura (flag `premium`): planos, recorrência no cartão e/ou Pix Automático (PD2)?

**Studio**
- B38 Upload: multipart S3 ou tus? Limites (tamanho, duração, 9:16), transcodificação e eventos de progresso?
- B39 Thumbnails: frames sugeridos pelo backend ou imagem enviada pronta?
- B40 Agendamento: fuso de referência e job de publicação?
- B41 Revisão antes de publicar (`in_review`), prazo, estados `removed` e `age_restricted`, `timeline` do episódio?
- B42 `pricing-rules` (faixa de grátis, preços mín./máx., sugeridos, `feePercent`) e monetização por temporada (PD3, PD4)?
- B43 KYC: provedor, registro do consentimento biométrico (`biometricConsent`, versão), PF/PJ, só Pix ou também conta bancária?
- B44 Consulta DICT do titular da chave Pix (`pix-lookup`) antes de salvar?
- B45 Saques: mínimo, taxa, `holdDays`/`holdReason`, frequência, `e2eId` e comprovante PDF?
- B46 Analytics: latência (tempo real × D-1) e novos endpoints (traffic, novelas, funnel, episódio)?
- B47 Um criador pode ter vários canais? Colaboradores?
- B48 "Produzida com IA" + `aiElements` + declarações: imutáveis após publicar? Versionadas?
- B49 `GET /creator/account-status` e `/creator/cases` (situação do canal, casos de moderação e direitos autorais)?
- B50 Idade mínima do criador (`CREATOR_UNDERAGE`) validada no servidor (PD1)?

**LGPD e suporte**
- B51 Exportação de dados (`/me/data-export`): formato, prazo e link assinado com reautenticação?
- B52 Exclusão: soft delete de 30 dias, `deletion-eligibility`, retenção legal de registros de compra?
- B53 Encarregado (DPO): `GET /legal/dpo`?
- B54 SAC: `POST /help/contact` → `protocol` (aceita anônimo), opções de atendimento humano (`/help/contact-options`)?

**Geral**
- B55 Erros RFC 9457 com `code` estável e paginação por cursor (`Page<T>` com `total` opcional) — aceitos?
- B56 OpenAPI publicada e staging com seeds para testes de contrato/E2E?
- B57 `Idempotency-Key` em checkouts, pagamentos, reembolsos, saques e publicação?
- B58 Webhook de revalidação, sitemap paginado, feature flags em `/config`, rate limits por endpoint e CDN de imagens com transformação?

---

## 8. Arquivos alterados nesta revisão
| Arquivo | O que mudou |
|---|---|
| `01-design-system.md` | `/busca` no `SearchBar`; selo "Produzida com IA"; §4.6 (domínio) e §4.7 (conformidade); ícones novos (§7); selos de classificação (§8); entregável 6 (§9) |
| `02-arquitetura.md` | `AgeRating` com 6; "Pular" do onboarding; `PaywallModal`; histórico de ganhos; §3.6 (24 rotas); §6.1 (tipos); §7.17 (endpoints); `consentStore`; nota em §22 apontando para este §7 |
| `03-espectador.md` | Rotas, endpoints e tipos alinhados; regras transversais de classificação, IA, menores, cookies e legendas; ESP-04, ESP-13 e ESP-14 com itens legais; telas **ESP-22 a ESP-26**; jornada e pendências atualizadas |
| `04-social-monetizacao.md` | Tabela de rotas refeita; tipos mapeados; endpoints alinhados; deep links concretos; denúncia pública com protocolo; checkout com "Quem vende", reembolso, Pix com recebedor; Premium atrás de flag; SAC/DPO; telas **SOC-39 a SOC-46** |
| `05-studio.md` | `/creator/*`; rotas do 02; tipos mapeados; maioridade do criador, biometria, titular da chave Pix, declarações e elementos de IA, retido × disponível, E2E; ciclo de vida com `removed`/`age_restricted`; telas **STU-29 e STU-30** |
