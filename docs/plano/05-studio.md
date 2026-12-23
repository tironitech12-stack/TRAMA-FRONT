# TRAMA Studio — Plano de telas do criador (05)

> Responsável: Agente Studio. Segue `00-briefing-base.md` (stack, tokens, formato obrigatório).
> Telas do espectador: ver **ESP** (`03-espectador.md`). Comentários, chat, notificações, pagamento do espectador e configurações da conta: ver **SOC** (`04-social-monetizacao.md`).
> Componentes base: ver `01-design-system.md`. Rotas/camada `src/lib/api`/MSW: ver `02-arquitetura.md`.

---

## 0. Decisões do Studio

### 0.1 Shell e navegação
- **Header Studio** (`AppHeader (studio)`): logo "TRAMA | Studio" à esquerda, sino (ponto vermelho = não lidas, abre notificações filtradas "Studio" → ver SOC) e avatar do canal (menu: Ver canal público → ESP, Configurações do canal STU-26, Voltar ao app espectador, Sair).
- **Header de página** (`PageHeader`): seta voltar + título H1 + ação opcional à direita (ex.: botão "Rascunho" no modelo 15).
- **Bottom nav Studio** (5 itens): Studio · Novelas · Publicar · Analytics · Ganhos. Desktop ≥1024px: vira sidebar à esquerda com os mesmos itens + Comentários, Mensagens, Configurações.
- **Inconsistências dos modelos e decisões:**
  | Ponto | Modelos | Decisão |
  |---|---|---|
  | Ícone Novelas | TV (14), camadas (15), play-quadrado (16) | `Layers` (lucide) |
  | Ícone Ganhos | moedas (14, 15), cifrão (16) | `Coins` (moeda BRL, evita "$") |
  | Ícone Studio | claquete | `Clapperboard` |
  | Aba ativa em "Nova novela" | Studio (15) | Rotas `/studio/novelas/**` ativam **Novelas** |
  | Header do onboarding | logo centralizado sem sino/avatar (14) | Manter: onboarding usa `AppHeader (focus)` (voltar + logo centralizado) |
  | Bottom nav no onboarding | visível (14) | Visível, mas com guard: qualquer aba ≠ Studio redireciona para a etapa pendente com toast "Conclua seu canal para continuar" |
  | Numeração no modelo 16 | Ep.01, 02, 08, 09, 10 (salto) | Mock deve ter numeração contínua; número é derivado da ordem (ver STU-09) |
- **Guard de criador**: middleware/route-guard em `/studio/**`. o middleware decide pelas claims de sessão (02 §4.2); no cliente, `GET /creator/me` → 404 ⇒ `/studio/comecar`; `onboardingStep !== 'done'` ⇒ etapa pendente. Exceção: `/studio/comecar/**`.

### 0.2 Tipos (revisão cruzada — 06 §3)
**Fonte de verdade dos tipos: `02-arquitetura.md` §6 e §6.1.** O rascunho de tipos próprios deste plano foi removido para não haver dois contratos. Mapeamento dos nomes usados nas telas abaixo:

| Nome usado aqui | Tipo canônico (02) | Observações |
|---|---|---|
| `Channel` (com `onboardingStep`, `payoutStatus`, `kycStatus`) | `Channel` + `CreatorProfile` | `onboardingStep: 1 \| 2 \| 3 \| 'done'` (não `'profile'…`); `kycStatus` adicionado ao `CreatorProfile` |
| `Genre` (enum) | `Genre` (objeto `{id, slug, name}`) | formulários enviam `genreId` |
| `AgeRating` | `AgeRating = 'L'\|'6'\|'10'\|'12'\|'14'\|'16'\|'18'` | faixa **6** incluída (ClassInd 2025) + `contentDescriptors` |
| `Novela` (studio) | `Novela & { status: NovelaStatus }` | `aiProduced` → `aiGenerated` (+ `aiElements`); `progress` → `runStatus`; `coverUrl` → `poster` (2:3) / `cover` (16:9) |
| `Episode` (studio) | `StudioEpisode` | `order` → `position`; `scheduledAt` → `scheduledFor`; `moderation` com `decisionId`; status inclui `uploading`, `in_review`, `rejected`, `removed`, `age_restricted` |
| `Monetization` (por temporada) | `SeasonMonetization` (02 §6.1) | dinheiro como `Money`; `feePercent` vem de `GET /creator/pricing-rules` |
| `Upload` | `UploadSession` + `MediaAsset` | `kind` → `purpose` (`channel_avatar`, `channel_cover`, `novela_poster`, `novela_cover`, `character_image`, `episode_video`, `episode_thumb`, `subtitle`) |
| `AnalyticsSummary`, `Kpi`, `Range` | `AnalyticsOverview`, `AnalyticsSeries` | `range` → `period` (`7d`, `28d`, `90d`, `365d`, `custom`) |
| `Earnings` | `EarningsSummary` | `payoutFee`/`payoutMethod` adicionados em 02 §6.1 |
| `Sale` | `LedgerEntry` (`type: 'sale'`) | bruto/taxa/líquido em `LedgerEntry.breakdown` (02 §6.1) |
| `Payout` | `Payout` | + `e2eId` (comprovante Pix) |
| `BRLCents` | `Money { amountCents, currency: 'BRL' }` | **dinheiro sempre em centavos**, em todo o produto |

Paginação: `Page<T> = { items, nextCursor, total? }` (02 §5.4). Erros: envelope RFC 9457 com `code` e `fields` (02 §5.1), mapeados para erros de campo no RHF.

### 0.3 Dados sensíveis (Etapa 3 / Recebimentos)
- CPF/CNPJ, chave Pix, dados bancários e documentos **só são coletados e enviados** ao backend (HTTPS). Nunca em `localStorage`/`sessionStorage`/IndexedDB, nem no rascunho automático de formulário, nem em logs, analytics ou Sentry (campos marcados `data-sensitive` e scrubber no client de erros).
- Após salvar, o front só recebe/exibe versão **mascarada** (`***.456.789-**`, `j***@gmail.com`).
- **Idade do criador**: o Studio (criar canal, publicar e monetizar) exige titular **maior de 18 anos** — padrão conservador; a idade mínima vem de `GET /config → creator.minAge` (decisão pendente 06 §6 PD1). Contas com `ageBand` < `creator.minAge` não veem o card do Studio (ESP-20) e `/studio/*` responde com tela "O Studio é para maiores de 18 anos".
- **Biometria** (LGPD art. 11 — dado sensível): antes de abrir o provedor de KYC, consentimento específico e destacado, separado dos termos (STU-03).
- Verificação de identidade: o backend devolve uma sessão do provedor de KYC (`verificationUrl` ou token de SDK). O front abre o fluxo do provedor (webview/redirect) e só acompanha o status — não processa documento nem selfie.

---

## 1. Onboarding do criador — "Comece a criar"

### STU-01 — Comece a criar · Etapa 1 Perfil
- Rota: `/studio/comecar/perfil` (entrada `/studio/comecar` redireciona para a etapa pendente)
- Modelo de referência: `14-studio-comece-a-criar.jpeg`
- Objetivo: criar o canal do criador (identidade pública).
- Layout (de cima p/ baixo):
  1. `AppHeader (focus)`: voltar (volta ao Perfil do espectador → ESP) + logo "TRAMA Studio" centralizado.
  2. Hero com arte (Zé Limão e Tomate), título "Comece a criar", subtítulo "Publique suas histórias, construa sua audiência e monetize seu conteúdo.", traço rosa decorativo.
  3. "Etapa 1 de 3" + `Stepper` horizontal com 3 nós com ícone (Perfil `User`, Direitos `ShieldCheck`, Recebimentos `Wallet`); nó atual roxo cheio, linha de progresso roxa até o meio.
  4. Card: à esquerda `CoverPicker (avatar)` circular (borda roxa, botão câmera); à direita, empilhados: "Nome do canal" (input), "Nome de usuário" (input com prefixo "@" e indicador de disponibilidade), "Categoria" (select).
  5. "Sobre seu canal" — textarea com contador `93/160`.
  6. "Capa do canal (opcional)" — `CoverPicker` 16:9 com botão câmera.
  7. Botão primário full-width "Continuar →" (fixo acima da bottom nav em telas pequenas).
  8. Bottom nav Studio (com guard, ver 0.1).
- Componentes usados: AppHeader (focus), HeroBanner, Stepper, CoverPicker (avatar), ImageCropper (sheet), Input, HandleField, Select, Textarea + CharCounter, CoverPicker, Button (primary), BottomNav (studio), Toast.
- Estados:
  - loading: skeleton do card (avatar circular + 3 inputs) enquanto `GET /creator/me` resolve.
  - vazio: formulário em branco; nome do canal pré-preenchido com nome do usuário; @ sugerido a partir do nome (slug).
  - erro: erro de campo inline (ver §Validação); erro de rede no envio → toast "Não foi possível salvar. Tentar novamente" e botão reabilitado; upload de imagem falhou → miniatura com ícone de alerta + "Reenviar".
  - sucesso: navega para STU-02, stepper anima nó 1 → check.
  - offline: banner "Você está offline"; "Continuar" desabilitado; dados digitados mantidos (rascunho local permitido nesta etapa — não há dado sensível).
- Interações e navegação:
  - Avatar/capa: toque abre seletor de arquivo → `ImageCropper` (1:1 para avatar, 16:9 para capa) → upload via `POST /uploads` (purpose `channel_avatar`/`channel_cover`) em segundo plano; Continuar aguarda uploads pendentes.
  - @usuário: normaliza para minúsculas, remove espaços/acentos; debounce 400 ms → checagem de disponibilidade; ícone: spinner → check verde "Disponível" / X rosa "Indisponível" + até 3 sugestões clicáveis.
  - Continuar: valida, `POST /creator/onboarding` (primeira vez) ou `PATCH /creator/channel` (retorno à etapa).
- Dados (endpoints + tipos):
  - `GET /creator/me` → `CreatorProfile & {channel: Channel}` | 404
  - `GET /auth/username-available?u=x&scope=channel` → `{ available, suggestions[] }`
  - `GET /genres` → `Genre[]`
  - `POST /uploads` `{ purpose: 'channel_avatar'|'channel_cover', fileName, mimeType, sizeBytes }` → `UploadSession`; `POST /uploads/:id/complete` → `MediaAsset`
  - `POST /creator/onboarding` `{ name, handle, categoryId, about, avatarAssetId?, coverAssetId? }` → `CreatorProfile` (409 `HANDLE_TAKEN`)
  - `PATCH /creator/channel` (mesmo corpo parcial) → `Channel`
- Critérios de aceite:
  - Fiel ao modelo 14 (ordem, rótulos, contador `n/160`, "(opcional)" na capa).
  - "Continuar" só habilita com nome, @ disponível, categoria e avatar válidos; sobre é opcional mas ≤160.
  - 409 do backend no @ mostra erro no campo mesmo se a checagem prévia disse "Disponível".
  - Voltar para a etapa preserva dados já salvos.

### STU-02 — Comece a criar · Etapa 2 Direitos
- Rota: `/studio/comecar/direitos`
- Modelo de referência: derivada (stepper do modelo 14 + card "Declaração de direitos" do modelo 15)
- Objetivo: aceite dos Termos do Criador e declaração de direitos e uso de IA.
- Layout:
  1. AppHeader (focus); hero compacto (altura reduzida, sem texto longo).
  2. "Etapa 2 de 3" + Stepper (Perfil com check, Direitos ativo).
  3. Card "Termos do Criador TRAMA" — resumo em tópicos (o que pode publicar, monetização e taxa, remoção de conteúdo, moderação) + link "Ler termos completos" (abre sheet com texto rolável, versão `termsVersion`).
  4. Card "Uso de inteligência artificial" — texto: conteúdos produzidos com IA devem ser marcados com o selo "Produzida com IA"; proibido usar imagem/voz de pessoas reais sem autorização, deepfakes e conteúdo que viole direitos de terceiros.
  5. Card de aviso (borda/ícone rosa, estilo do modelo 15) "Declaração de direitos".
  6. Três `Checkbox` obrigatórios:
     - "Li e aceito os Termos do Criador"
     - "Declaro que possuo os direitos sobre as histórias, personagens e demais elementos que publicar, ou tenho autorização para usá-los"
     - "Vou sinalizar com 'Produzida com IA' todo conteúdo gerado com IA"
     (as declarações específicas por obra — pessoas reais, menores, propaganda política — são feitas em cada novela, STU-07)
  7. Botão "Aceitar e continuar →"; link de texto "Voltar".
- Componentes usados: AppHeader (focus), Stepper, Card, InfoCallout (variant danger), Checkbox, BottomSheet (termos), Button.
- Estados:
  - loading: skeleton dos cards enquanto `GET /legal/creator-terms` carrega.
  - vazio: n/a (conteúdo sempre presente).
  - erro: falha ao carregar termos → card de erro com "Tentar novamente" e botão principal desabilitado; falha no POST → toast.
  - sucesso: avança para STU-03.
  - offline: banner offline; botão desabilitado.
- Interações e navegação: botão desabilitado até 3 checkboxes marcados; "Ler termos completos" abre sheet e marca `viewedFullTerms` (enviado junto, não obrigatório). Voltar → STU-01.
- Dados:
  - `GET /legal/creator-terms` → `{ version, summary: string[], html, updatedAt }`
  - `POST /creator/onboarding/rights` `{ termsVersion, acceptedTerms: true, acceptedRights: true, acceptedAiPolicy: true, viewedFullTerms }` → `CreatorProfile` (`onboardingStep: 3`)
- Critérios de aceite: impossível avançar sem os 3 aceites; a versão aceita é enviada; reabrir a etapa após aceite mostra checkboxes marcados e data do aceite.

### STU-03 — Comece a criar · Etapa 3 Recebimentos
- Rota: `/studio/comecar/recebimentos`
- Modelo de referência: derivada (stepper do modelo 14; padrão de formulário dos modelos 14/15)
- Objetivo: cadastrar dados para receber ganhos e iniciar verificação de identidade. Pode ser pulada ("Configurar depois"), mas saque fica bloqueado.
- Layout:
  1. AppHeader (focus); "Etapa 3 de 3" + Stepper (2 checks, Recebimentos ativo).
  2. `Tabs (segmented)` "Pessoa física (CPF)" / "Pessoa jurídica (CNPJ)".
  3. Campos: Nome completo / Razão social; CPF ou CNPJ (máscara); Data de nascimento (só PF).
  4. Seção "Como você quer receber": `Tabs (segmented)` Pix (padrão) / Conta bancária.
     - Pix: Tipo de chave (select: CPF, CNPJ, e-mail, celular, aleatória) + Chave (máscara conforme tipo). Aviso "A chave deve estar no mesmo CPF/CNPJ informado acima." Ao sair do campo, consulta DICT via backend e mostra **"Titular da chave: J*** S*** · Banco X"** + `Checkbox` obrigatório "Confirmo que esta chave é minha" (estudo legal §6 — confirmação do titular antes do primeiro saque).
     - Conta bancária: Banco (combobox com busca, código COMPE), Agência, Conta + dígito, Tipo (corrente/poupança).
  5. Card "Verificação de identidade" com ícone `ScanFace`: texto curto ("Precisamos confirmar que você é maior de 18 anos e o titular dos dados.") + `ConsentCheckbox` **desmarcado e separado**: "Autorizo o tratamento da minha imagem (selfie) e do meu documento pelo {provedor} apenas para verificar minha identidade. Os dados biométricos são apagados após a verificação." + link "Saiba mais" + botão secundário "Verificar identidade" (habilita só com o consentimento) + badge de status (Não iniciada / Em análise / Aprovada / Reprovada).
  6. Nota de privacidade com ícone cadeado: "Seus dados são criptografados e usados apenas para pagamentos."
  7. Botão primário "Concluir"; link "Configurar depois".
- Componentes usados: Stepper, Tabs (segmented), Input com MaskedInput (CPF/CNPJ/telefone/data), Select, Combobox (bancos), Card, StatusBadge, Button, Modal (confirmar "Configurar depois").
- Estados:
  - loading: skeleton dos campos; botão "Concluir" com spinner durante envio.
  - vazio: campos vazios (nunca pré-preenchidos por cache local); se já cadastrado, mostra resumo mascarado + "Alterar dados".
  - erro: erros inline (CPF inválido, chave Pix incompatível com documento — `422 PIX_KEY_OWNER_MISMATCH` mapeado ao campo; titular menor de idade — `422 CREATOR_UNDERAGE` → "Para receber pela TRAMA o titular precisa ter 18 anos ou mais"); KYC reprovado → badge rosa + motivo + "Tentar de novo".
  - sucesso: avança STU-04.
  - offline: banner; formulário desabilitado (não guarda rascunho, por ser sensível).
- Interações e navegação:
  - "Verificar identidade" → `POST /creator/kyc/session {biometricConsent: true, consentVersion}` → abre `verificationUrl` (nova janela/webview); ao retornar (`?kyc=done`) refaz `GET /creator/kyc/status` (poll 5s por até 2 min).
  - "Concluir" exige dados de recebimento válidos; KYC pode estar "Em análise".
  - "Configurar depois" → Modal "Você só poderá sacar após cadastrar seus dados" → confirma → `POST /creator/onboarding/skip-payouts` → STU-04.
- Dados:
  - `GET /banks` → `{ code: string; name: string }[]`
  - `POST /creator/payout-account/pix-lookup` `{ keyType, key }` → `{ holderNameMasked, holderDocumentMasked, bankName, matchesDocument: boolean }` (adicionado ao 02 §7.17)
  - `PUT /creator/payout-account` `{ personType: 'pf'|'pj'; legalName; document; birthDate?; method: 'pix'|'bank'; pix?: { keyType: PixKeyType; key }; bank?: { bankCode; agency; account; accountDigit; accountType }; pixHolderConfirmed: true }` → `{ status; documentMasked; destinationMasked }`
  - `POST /creator/kyc/session` → `{ verificationUrl: string; expiresAt }`
  - `GET /creator/kyc/status` → `{ status: Channel['kycStatus']; reason?: string }`
  - `POST /creator/onboarding/skip-payouts` → `Channel`
- Critérios de aceite: consentimento biométrico separado, desmarcado e registrado com versão antes de abrir o KYC; nome do titular da chave Pix exibido e confirmado antes de salvar; CPF/CNPJ validados por dígito verificador no cliente; nenhum dado desta tela aparece em storage do navegador ou em payloads de analytics (verificado em teste); após salvar, apenas valores mascarados são exibidos.

### STU-04 — Canal criado (Conclusão)
- Rota: `/studio/comecar/concluido`
- Modelo de referência: derivada (padrão de sucesso do modelo 09 "Pagamento aprovado")
- Objetivo: celebrar e levar à primeira novela.
- Layout: ícone/ilustração de sucesso (check verde em círculo + confete leve); "Seu canal está no ar!"; card de preview do canal (capa, avatar, nome, @, categoria); checklist "Próximos passos": ✓ Perfil · ✓ Direitos · ✓/⚠ Recebimentos ("pendente" com link) · ○ Criar primeira novela · ○ Publicar primeiro episódio; botão primário "Criar minha primeira novela" (→ STU-07); secundário "Ir para o Studio" (→ STU-05).
- Componentes usados: SuccessState, ChannelPreviewCard, Checklist, Button.
- Estados: loading (skeleton do preview) / vazio n/a / erro (falha no GET → mostra só textos e botões) / sucesso (padrão) / offline (botões funcionam com cache).
- Interações e navegação: botões acima; voltar do sistema leva a STU-05 (não volta ao formulário).
- Dados: `GET /creator/me` → `CreatorProfile & {channel}`.
- Critérios de aceite: só acessível com `onboardingStep === 'done'`; checklist reflete status real de recebimentos.

---

## 2. Studio (home)

### STU-05 — Dashboard Studio
- Rota: `/studio`
- Modelo de referência: derivada (header/nav dos modelos 15/16; cards de superfície)
- Objetivo: visão rápida do canal e atalhos para as ações mais frequentes.
- Layout:
  1. AppHeader (studio).
  2. Saudação "Olá, Universo da Feira" + seletor de período compacto (7d / 28d).
  3. `AlertList` (se houver), cards com borda colorida: "Episódio reprovado na moderação: Ep. 05 'O fiscal' — Ver motivo" (rosa); "Cadastre seus dados de recebimento para sacar" (âmbar); "Verificação de identidade em análise" (neutro); "Upload interrompido — Retomar" (roxo).
  4. Grade 2×2 de `KpiCard`: Visualizações, Seguidores, Ganhos do período (R$), Tempo assistido — valor + variação % vs. período anterior (verde/rosa) + sparkline.
  5. Atalhos (`QuickAction` em linha rolável): + Nova novela, Publicar episódio, Ver ganhos, Comentários (badge não lidos), Mensagens (badge).
  6. "Próximos agendados": lista de até 3 episódios (`EpisodeRow` compacto com badge "Agendado" e data/hora) + "Ver todos".
  7. "Últimas novelas": carrossel horizontal de `NovelaCard` (pôster 2:3, título, status badge, views) + "Ver todas" → STU-06.
  8. "Comentários recentes": 3 itens (avatar, texto, episódio) → STU-24.
  9. BottomNav (studio) (Studio ativo).
- Componentes usados: AppHeader (studio), AlertCard, KpiCard, Sparkline, QuickAction, EpisodeRow, NovelaCard, StatusBadge, CommentPreview, Skeleton, EmptyState.
- Estados:
  - loading: skeleton por seção (KPIs, carrossel, lista) — seções carregam independentes.
  - vazio (canal sem novelas): KPIs zerados ocultos; EmptyState ilustrado "Sua primeira novela começa aqui" + botão "Criar novela".
  - erro: erro por seção com "Tentar novamente" (falha em uma não derruba as outras).
  - sucesso: conforme layout.
  - offline: banner; mostra dados em cache com "Atualizado às HH:mm".
- Interações e navegação: KPI → STU-18 com métrica pré-selecionada; alerta reprovado → STU-17; agendado → STU-15; novela → STU-09; pull-to-refresh.
- Dados:
  - `GET /creator/dashboard?period=7d` → `{ kpis: { views: Kpi; followers: Kpi; revenue: Kpi; watchTimeSec: Kpi; sparklines: Record<string, number[]> }; alerts: StudioAlert[]; scheduled: Episode[]; recentNovelas: Novela[]; recentComments: CommentPreview[]; unread: { comments: number; messages: number } }`
  - `type StudioAlert = { id; kind: 'episode_rejected'|'payout_missing'|'kyc_pending'|'kyc_rejected'|'upload_interrupted'|'payout_failed'; severity: 'danger'|'warning'|'info'; title; body; href; dismissible: boolean }`
  - `POST /creator/alerts/:id/dismiss` → 204
  - Upload interrompido também vem do IndexedDB local (ver STU-14).
- Critérios de aceite: alerta "episódio reprovado" sempre aparece até o episódio ser corrigido/excluído (não dispensável); valores monetários em BRL `Intl.NumberFormat('pt-BR')`; números grandes abreviados ("124,5 mil").

---

## 3. Novelas

### STU-06 — Lista de novelas
- Rota: `/studio/novelas?status=&q=`
- Modelo de referência: derivada (cards do modelo 16)
- Objetivo: encontrar e abrir novelas do canal.
- Layout: AppHeader (studio); título "Novelas" + botão "+ Nova novela"; `SearchBar` "Buscar por título"; `FilterChips` filtros: Todas · Publicadas · Rascunhos · Arquivadas (com contagem); ordenação (select: Atualizadas recentemente / Mais vistas / A–Z); lista de `NovelaListItem` (pôster 2:3 pequeno, título, gênero • nº episódios • temporadas, StatusBadge, views, menu ⋯); paginação infinita.
- Componentes usados: SearchBar, FilterChips, Select, NovelaListItem, StatusBadge, DropdownMenu, Modal (confirmar), Skeleton, EmptyState.
- Estados:
  - loading: 5 skeleton rows.
  - vazio: sem novelas → EmptyState "Nenhuma novela ainda" + "Criar novela"; filtro/busca sem resultado → "Nada encontrado para 'x'" + "Limpar filtros".
  - erro: card de erro + retry.
  - sucesso: lista.
  - offline: cache + banner; ações do menu desabilitadas.
- Interações e navegação: item → STU-09; ⋯: Editar detalhes (STU-10), Ver como espectador (→ ESP página da novela), Arquivar/Desarquivar, Excluir (só rascunho sem episódios publicados; dialog com nome digitado). Filtros e busca refletidos na URL (debounce 300 ms).
- Dados:
  - `GET /creator/novelas?status=draft|published|archived&q=&sort=updated|views|title&cursor=` → `Page<Novela>` + `counts: Record<NovelaStatus|'all', number>`
  - `POST /creator/novelas/:id/archive` / `POST /creator/novelas/:id/unarchive` → `Novela` (`unarchive` adicionado ao 02)
  - `DELETE /creator/novelas/:id` → 204 (409 `HAS_PUBLISHED_EPISODES`)
- Critérios de aceite: filtro + busca combinam; arquivar remove da aba atual com undo no toast (5 s).

### STU-07 — Nova novela
- Rota: `/studio/novelas/nova` (rascunho existente: `/studio/novelas/nova?draft=:id`)
- Modelo de referência: `15-studio-nova-novela.jpeg`
- Objetivo: cadastrar uma novela.
- Layout:
  1. AppHeader (studio).
  2. PageHeader: voltar + "Nova novela" + botão secundário pequeno "Rascunho" (ícone `FileText`) à direita → abre STU-08.
  3. Linha em 2 colunas: à esquerda `CoverPicker` pôster 2:3 + botão contorno roxo "Alterar capa" (ícone imagem); à direita: "Título da novela" (input), "Gênero" (select), "Classificação indicativa" (somente leitura: `RatingBadge` + descritores + botão "Classificar" que abre STU-29 — autoclassificação guiada, faixas L, 6, 10, 12, 14, 16, 18), "Idioma" (select, padrão Português (Brasil)).
  4. "Sinopse" textarea full-width, contador `229/500`.
  5. Linha de toggle: ícone `Sparkles` roxo, "Produzida com IA" + "Esta novela é criada com o apoio de inteligência artificial." + `Switch` (padrão ligado). Quando ligado, abaixo: **"O que foi gerado com IA?"** — `Checkbox`es (pelo menos 1): Imagens e cenários · Personagens · Vozes · Roteiro · Música e trilha · Edição/montagem; campo opcional "Ferramentas usadas" (alimenta `aiDisclosure` exibido na aba Sobre — ESP-13).
  6. "Formato" select: Série de episódios / Minissérie / Especial.
  7. `InfoCallout` danger (borda e ícone escudo rosa): "Declaração de direitos — Ao criar a novela, você declara que possui os direitos sobre a história, os personagens e os demais elementos da obra, ou que tem autorização para usá-los na TRAMA."
  7b. **Declarações obrigatórias** (`ConsentCheckbox`, todas desmarcadas por padrão; estudo legal §5): "Esta novela não usa imagem ou voz de pessoas reais sem autorização (inclui deepfakes)" · "Não retrata crianças ou adolescentes reais e não sexualiza personagens menores de idade" · "Não é propaganda política ou eleitoral" · "Tenho os direitos sobre a obra (declaração acima)".
  8. Botão primário "Criar novela"; botão contorno "Salvar rascunho".
  9. BottomNav (studio) (Novelas ativo — ver 0.1).
- Componentes usados: AppHeader (studio), PageHeader, CoverPicker, ImageCropper, Input, Select, Textarea + CharCounter, ToggleRow, InfoCallout, Button, BottomSheet (STU-08), Modal (sair sem salvar), Toast.
- Estados:
  - loading: com `?draft=` → skeleton do formulário; envio → spinner no botão acionado, ambos desabilitados.
  - vazio: formulário em branco, idioma pt-BR, IA ligado, formato "Série de episódios"; capa placeholder com ícone e "Adicionar capa".
  - erro: inline por campo; capa fora do padrão (ver Validação) → mensagem sob a capa; falha de rede → toast + dados preservados (autosave local, sem dado sensível).
  - sucesso: "Criar novela" → toast "Novela criada" e navega para STU-09 com estado vazio "Adicione o primeiro episódio"; "Salvar rascunho" → toast "Rascunho salvo" e permanece (URL vira `?draft=id`).
  - offline: banner; "Criar novela" desabilitado; "Salvar rascunho" salva local e sincroniza ao reconectar.
- Interações e navegação:
  - Autosave local a cada 2 s de inatividade (`localStorage` chave `trama:novela-draft`), e autosave remoto a cada 30 s se já existe `draftId`.
  - "Criar novela" exige todos os obrigatórios + capa + declarações + classificação; "Salvar rascunho" exige só título.
  - "Classificar" abre STU-29 (sheet no mobile / painel no desktop); "Criar novela" exige a autoclassificação concluída.
  - Desligar "Produzida com IA" → Modal de confirmação "Confirme que nenhum elemento desta novela foi gerado com IA" (a plataforma exige rotulagem).
  - Voltar com alterações não salvas → Modal "Descartar / Salvar rascunho".
- Dados:
  - `GET /genres`, `GET /languages` → `{ code; label }[]` (adicionado ao 02)
  - `POST /uploads` `{ purpose: 'novela_poster' }` → `UploadSession` (+ `novela_cover` 16:9 opcional)
  - `POST /creator/novelas` `{ title, genreId, ageRating, contentDescriptors, ratingAnswers, language, synopsis, aiGenerated, aiElements, format, posterAssetId, rightsDeclared: true, declarations: { noRealPeopleWithoutConsent, noRealMinors, notPoliticalAd }, status: 'draft'|'published' }` → `Novela` (cria automaticamente Temporada 1)
  - `PATCH /creator/novelas/:id` (rascunho existente) → `Novela`
- Critérios de aceite: fiel ao modelo 15; contador de sinopse atualiza ao digitar e bloqueia >500; "Criar novela" exige as 4 declarações, a autoclassificação (STU-29) e, se IA ligada, ≥1 elemento de IA; envia `rightsDeclared: true` + `declarations` e o backend registra data e versão de cada declaração; novela criada já possui "Temporada 1". Observação: "Criar novela" publica a página da novela, mas ela só fica visível ao espectador quando houver ≥1 episódio publicado.

### STU-08 — Rascunhos de novela (sheet)
- Rota: overlay sobre STU-07 (`?sheet=rascunhos`)
- Modelo de referência: derivada (botão "Rascunho" do modelo 15)
- Objetivo: retomar um rascunho salvo.
- Layout: bottom sheet "Rascunhos" com lista (miniatura da capa, título, "Editado há 2 h", ⋯ Excluir) e item "Rascunho local não salvo" no topo se houver autosave local.
- Componentes usados: BottomSheet, ListItem, DropdownMenu, Modal, EmptyState.
- Estados: loading (3 skeleton rows) / vazio ("Você não tem rascunhos") / erro (retry) / sucesso / offline (só rascunho local).
- Interações e navegação: tocar → carrega em STU-07 (`?draft=id`); se houver alterações no formulário atual, pergunta antes de substituir.
- Dados: `GET /creator/novelas?status=draft&limit=20` → `Page<Novela>`; `DELETE /creator/novelas/:id` → 204.
- Critérios de aceite: excluir rascunho pede confirmação; rascunho local aparece mesmo offline.

### STU-09 — Gerenciar novela · aba Episódios
- Rota: `/studio/novelas/[novelaId]?temporada=[seasonId]` (aba padrão)
- Modelo de referência: `16-studio-gerenciar-novela.jpeg`
- Objetivo: gerenciar episódios da temporada: ordem, status, ações.
- Layout:
  1. AppHeader (studio).
  2. PageHeader: voltar + título da novela.
  3. Cabeçalho: pôster 2:3 à esquerda; à direita título (H2), sinopse em 2 linhas (truncada), StatusBadge da novela ("▶ Publicada" verde / "Rascunho" / "Arquivada").
  4. Linha de ações: `SeasonSelect` ("Temporada 1 ⌄", última opção "Gerenciar temporadas" → STU-13) + botão primário "+ Episódio" (→ STU-14 com novela/temporada pré-selecionadas).
  5. `Tabs`: Episódios (ativa, sublinhado roxo) · Detalhes · Monetização.
  6. Lista `SortableList` de `EpisodeRow (studio)`: handle de arrastar (6 pontos) | miniatura 16:9 com duração (02:14) | "Ep. 01" + título bold + linha meta | StatusBadge à direita | menu ⋯.
     - Publicada (verde, ícone play): meta "▶ 124,5 mil visualizações".
     - Agendado (roxo contorno, ícone calendário): meta "📅 — Agendado para 02 de fev, 19:00".
     - Rascunho (cinza contorno, ícone lápis): meta "▶ —".
     - Derivados: Processando (spinner + %), Em moderação (relógio, âmbar), Reprovado (rosa, ícone alerta), Despublicado (cinza), Falhou (rosa). Teaser/trailer exibem tag "Teaser"/"Trailer" e ficam numa seção separada no topo "Extras".
  7. BottomNav (studio) (Novelas ativo).
- Componentes usados: PageHeader, NovelaHeader, StatusBadge, SeasonSelect, Button, Tabs, SortableList (dnd-kit), EpisodeRow (studio), DragHandle, DropdownMenu, Modal, DateTimePicker (via STU-16), Toast, Skeleton, EmptyState.
- Estados:
  - loading: skeleton do cabeçalho + 5 linhas.
  - vazio: temporada sem episódios → EmptyState "Nenhum episódio nesta temporada" + "+ Adicionar episódio".
  - erro: erro do cabeçalho → página de erro com retry; erro só da lista → card de erro na área da lista; falha ao reordenar → reverte a ordem (optimistic rollback) + toast "Não foi possível reordenar".
  - sucesso: lista; status de episódios em processamento atualiza por polling (10 s) ou evento realtime `episode.status_changed`.
  - offline: banner; arrastar e menu desabilitados; lista em cache.
- Interações e navegação:
  - Arrastar pelo handle (pointer + teclado: foco no handle, Espaço pega, ↑/↓ move, Espaço solta; anúncio ARIA "Ep. 08 movido para posição 3"). Ao soltar → `PUT /creator/seasons/:seasonId/episodes/order` otimista. **O número "Ep. xx" é recalculado pela posição** (contínuo 01…n); o backend devolve os números finais.
  - Reordenar episódio já publicado → aviso inline "A ordem também muda para quem está assistindo".
  - Tocar na linha → STU-15 (Editar episódio); se em processamento/moderação/reprovado → STU-17.
  - Menu ⋯ (varia por status — ver STU-16): Editar · Agendar/Reagendar · Publicar agora · Despublicar · Ver analytics (STU-20) · Ver como espectador · Excluir.
  - Tabs trocam rota (`/detalhes`, `/monetizacao`) preservando `?temporada`.
- Dados:
  - `GET /creator/novelas/:id` → `Novela`
  - `GET /creator/seasons/:seasonId/episodes` → `StudioEpisode[]` (ordenados por `position`)
  - `PUT /creator/seasons/:seasonId/episodes/order` `{ episodeIds: ID[] }` → `StudioEpisode[]` (com `number`/`position` finais)
  - Realtime: canal `studio:episodes` evento `{ type: 'episode.status_changed'; episodeId; status; processing? }`
- Critérios de aceite: fiel ao modelo 16; drag-and-drop funciona com toque, mouse e teclado; reordenar persiste após recarregar; badges seguem cores do briefing (verde publicada, roxo agendado, cinza rascunho, rosa reprovado).

### STU-10 — Gerenciar novela · aba Detalhes
- Rota: `/studio/novelas/[novelaId]/detalhes`
- Modelo de referência: derivada (mesmo formulário do modelo 15 + abas do 16)
- Objetivo: editar metadados e personagens da novela.
- Layout:
  1. Cabeçalho e Tabs de STU-09 (Detalhes ativa).
  2. Formulário do STU-07 (capa, título, gênero, classificação, idioma, sinopse, Produzida com IA, formato) + campo "Situação da série": Em andamento / Finalizada.
  3. Seção "Personagens" (subtítulo: "Ajudam o público a encontrar sua novela na busca"): grade/lista de `CharacterCard` (imagem circular, nome, descrição 1 linha, handle de arrastar para ordem) + card "+ Adicionar personagem" → STU-11. Máx. 20.
  4. Seção "Visibilidade": botões "Arquivar novela" (contorno) e "Excluir novela" (texto rosa, só se permitido).
  5. Barra fixa inferior quando houver alterações: "Descartar" + "Salvar alterações".
- Componentes usados: Tabs, CoverPicker, Input, Select, Textarea, ToggleRow, Tabs (segmented), CharacterCard, SortableList, StickyActionBar, Modal, Toast.
- Estados:
  - loading: skeleton do formulário e de 3 personagens.
  - vazio: sem personagens → card tracejado "Cadastre os personagens da sua novela" + botão.
  - erro: inline por campo; falha ao salvar → toast, formulário mantém valores.
  - sucesso: toast "Alterações salvas"; barra some.
  - offline: campos somente leitura + banner.
- Interações e navegação: alterar título/capa de novela publicada mostra aviso "Mudanças aparecem para o público imediatamente"; alterar classificação para maior exige confirmação; sair com alterações não salvas → Modal. Personagem: tocar → STU-11 (edição); arrastar reordena.
- Dados:
  - `GET /creator/novelas/:id` → `Novela`
  - `PATCH /creator/novelas/:id` `Partial<{ title, genreId, ageRating, contentDescriptors, language, synopsis, aiGenerated, aiElements, format, runStatus, posterAssetId }>` → `Novela`
  - `GET /creator/novelas/:id/characters` → `Character[]`
  - `PATCH /creator/novelas/:id/characters/reorder` `{ orderedIds }` → `Character[]`
- Critérios de aceite: só envia campos alterados (dirty fields); personagens salvos aparecem na busca do app (contrato com ESP: `GET /search?q=` retorna `characters`).

### STU-11 — Personagem (criar/editar)
- Rota: `/studio/novelas/[novelaId]/personagens` (lista completa; atalho "Gerenciar personagens" na seção de STU-10) + sheet `?personagem=new|:characterId`
- Modelo de referência: derivada
- Objetivo: cadastrar personagem pesquisável.
- Layout: título "Novo personagem"/"Editar personagem"; `CoverPicker (avatar)` (imagem 1:1); "Nome" (input, ≤40); "Descrição" (textarea ≤200, contador); "Apelidos/termos de busca" (`TagInput`, até 5, opcional); botões "Salvar personagem" e "Excluir" (só edição, texto rosa).
- Componentes usados: BottomSheet (mobile) / Modal (desktop), CoverPicker (avatar), ImageCropper, Input, Textarea, TagInput, Button.
- Estados: loading (spinner no salvar) / vazio (formulário em branco) / erro (inline; nome duplicado na mesma novela `409 CHARACTER_EXISTS`) / sucesso (fecha e insere na lista com destaque) / offline (salvar desabilitado).
- Interações e navegação: fechar com alterações → confirmação; excluir → Modal "Excluir {nome}?".
- Dados:
  - `POST /uploads` `{ purpose: 'character_image' }`
  - `POST /creator/novelas/:id/characters` `{ name, shortBio, imageAssetId?, aliases: string[] }` → `Character`
  - `PATCH /creator/characters/:characterId` → `Character`; `DELETE /creator/characters/:characterId` → 204
- Critérios de aceite: nome obrigatório; imagem opcional (placeholder com inicial); salva sem recarregar a página.

### STU-12 — Gerenciar novela · aba Monetização
- Rota: `/studio/novelas/[novelaId]/monetizacao?temporada=[seasonId]`
- Modelo de referência: derivada (paywall do modelo 07 como prévia)
- Objetivo: definir o que é grátis e quanto custa, por temporada.
- Layout:
  1. Cabeçalho e Tabs (Monetização ativa); SeasonSelect.
  2. Se recebimentos não configurados: `InfoCallout` warning "Configure seus recebimentos para vender episódios" + "Configurar" (→ STU-27). Toggle de cobrança fica desabilitado.
  3. `ToggleRow` "Cobrar por episódios desta temporada".
  4. "Episódios grátis iniciais": `NumberStepper` (−/+) entre `pricing-rules.freeEpisodes.min` e `.max` (padrão = `pricing-rules.freeEpisodes.default`; nada fixado no front — decisão pendente 06 §6 PD3) + texto "Ep. 01 a 03 grátis".
  5. "Preço por episódio": `CurrencyInput` (R$) + chips de sugestão vindos de `pricing-rules.suggestedPrices` (limites `min`/`max` do backend — estudo de mercado P13).
  6. "Preço da temporada completa" (opcional): `CurrencyInput` + texto calculado "Economia de 49% para o espectador (5 episódios pagos × R$ 2,90 = R$ 14,50)".
  7. "Você recebe" (resumo): por episódio R$ x,xx / por temporada R$ y,yy após taxa da plataforma (`pricing-rules.feePercent` do backend; o front nunca assume a taxa — decisão pendente 06 §6 PD4).
  8. "Prévia do paywall": `PaywallModal (preview)` — réplica não interativa do modal do modelo 07 (cadeado, arte da novela, "A confusão só está começando!", opção "Próximo episódio • R$ 2,90 — Desbloqueia o Episódio 04", opção "RECOMENDADO Temporada completa • R$ 14,90 — Desbloqueia os Episódios 04 ao 08", botão "Desbloquear temporada"), atualizada em tempo real. Componente compartilhado com SOC (mesmo componente em modo `preview`).
  9. StickyActionBar "Salvar preços".
- Componentes usados: Tabs, Select (temporada), InfoCallout, ToggleRow, NumberStepper, CurrencyInput, Chip, PriceSummary, PaywallModal (preview) (de SOC), StickyActionBar, Toast.
- Estados:
  - loading: skeleton dos campos e da prévia.
  - vazio: temporada sem episódios pagos (grátis ≥ total) → prévia substituída por "Todos os episódios estão grátis".
  - erro: validações inline (ver §Validação); falha ao salvar → toast.
  - sucesso: toast "Preços atualizados. Valem para novas compras."
  - offline: somente leitura.
- Interações e navegação: alterar preço com vendas já realizadas → Modal "Quem já comprou mantém o acesso". Trocar temporada com alterações não salvas → confirmação.
- Dados:
  - `GET /creator/seasons/:seasonId/monetization` → `SeasonMonetization` (02 §6.1) + `GET /creator/pricing-rules`
  - `PUT /creator/seasons/:seasonId/monetization` `{ enabled, freeEpisodes, pricePerEpisode: Money, seasonPrice: Money | null }` → `SeasonMonetization`
- Critérios de aceite: prévia reflete exatamente o que o espectador verá (mesmo componente do SOC); valores em centavos no contrato; episódios marcados manualmente como "grátis" em STU-14/15 são respeitados e listados ("Ep. 06 grátis por escolha").

### STU-13 — Gerenciar temporadas
- Rota: `/studio/novelas/[novelaId]/temporadas`
- Modelo de referência: derivada
- Objetivo: criar, renomear, reordenar e excluir temporadas.
- Layout: PageHeader "Temporadas"; lista `SeasonRow` (handle, "Temporada 1", título opcional "A feira abriu", "8 episódios", ⋯ Renomear / Excluir); botão "+ Nova temporada" → Modal com "Título (opcional)".
- Componentes usados: PageHeader, SortableList, SeasonRow, DropdownMenu, Modal, Input, Toast.
- Estados: loading (skeleton) / vazio (impossível — sempre há T1) / erro (retry; excluir com episódios publicados → `409 SEASON_HAS_PUBLISHED`) / sucesso (toast) / offline (somente leitura).
- Interações e navegação: excluir só temporada sem episódios publicados (Modal: "Os rascunhos desta temporada também serão excluídos"); reordenar renumera temporadas.
- Dados:
  - `GET /creator/novelas/:id/seasons` → `SeasonSummary[]`
  - `POST /creator/novelas/:id/seasons` `{ title?: string }` → `SeasonSummary`
  - `PATCH /creator/seasons/:seasonId` `{ title }` → `SeasonSummary`
  - `PATCH /creator/novelas/:id/seasons/reorder` `{ orderedIds }` → `SeasonSummary[]`
  - `DELETE /creator/seasons/:seasonId` → 204
- Critérios de aceite: nova temporada aparece no SeasonSelect de STU-09/12/14 sem recarregar; mínimo 1 temporada.

---

## 4. Episódios

### STU-14 — Publicar / Novo episódio
- Rota: `/studio/novelas/[novelaId]/episodios/novo?temporada=&tipo=episode|teaser|trailer` (formulário). Entrada pela aba Publicar: `/studio/publicar` mostra só o bloco **Destino** (novela/temporada/tipo + upload em andamento, se houver) e redireciona para a rota acima (02 §3.3); trocar a novela no bloco Destino troca a rota.
- Modelo de referência: derivada (formulário dos modelos 14/15; lista do 16)
- Objetivo: enviar vídeo e publicar/agendar um episódio.
- Layout (formulário único em seções; desktop em 2 colunas: vídeo à esquerda, campos à direita):
  1. AppHeader (studio) + PageHeader "Publicar episódio".
  2. **Destino**: "Novela" (select com capa miniatura; opção "+ Nova novela") e "Temporada" (select) + `Tabs (segmented)` tipo: Episódio · Teaser · Trailer.
  3. **Vídeo**: `UploadDropzone` vertical 9:16 ("Toque para enviar ou arraste o vídeo — MP4/MOV vertical 9:16, até 10 min, até 2 GB"). Após escolher: preview 9:16 com `UploadProgress` (barra roxa, %, MB enviados/total, velocidade, tempo restante, botões Pausar/Retomar/Cancelar). Duração detectada automaticamente (somente leitura, "02:48").
  4. **Miniatura**: carrossel de 3 quadros sugeridos (gerados no cliente a partir do vídeo, via `<video>` + canvas) + "Enviar imagem" (9:16).
  5. **Informações**: "Título" (≤80, contador); "Número do episódio" somente leitura ("Será o Ep. 11" — derivado da posição, ver STU-09; regra a confirmar com o backend, 06 §7); "Descrição" (≤1000, contador).
  6. **Legendas**: lista de arquivos (.vtt/.srt) com idioma; "+ Adicionar legenda".
  7. **Produzida com IA**: ToggleRow (herda da novela; se novela é IA, desligar pede confirmação).
  8. **Acesso**: Tabs (segmented) Gratuito / Pago — padrão calculado pela regra da temporada (STU-12): "Este episódio está dentro dos 3 grátis".
  9. **Publicação**: RadioGroup "Publicar agora" / "Agendar" → `DateTimePicker` (data + hora, fuso America/Sao_Paulo exibido) / "Salvar como rascunho".
  10. Checkbox de direitos: "Declaro que tenho os direitos sobre este vídeo" (obrigatório para publicar/agendar).
  11. Botão primário dinâmico: "Publicar episódio" / "Agendar para 02/02 às 19:00" / "Salvar rascunho".
- Componentes usados: Select (com imagem), Tabs (segmented), UploadDropzone, UploadProgress, ThumbnailPicker, Input, NumberField, Textarea, SubtitleList, FileInput, ToggleRow, RadioGroup, DateTimePicker, Checkbox, Button, Modal, Toast, ResumeUploadBanner.
- Estados:
  - loading: carregando novelas/temporadas → skeleton dos selects.
  - vazio: canal sem novelas → EmptyState "Crie uma novela antes de publicar" + "Criar novela" (→ STU-07).
  - erro: arquivo inválido (formato, não vertical, >2 GB, >10 min) → erro na dropzone antes do upload; falha de rede no upload → pausa automática + "Retomar"; URL pré-assinada expirada → renova (`POST /uploads/:id/parts`) e continua; falha no POST do episódio → toast, upload preservado.
  - sucesso: toast + navega para STU-17 (status de processamento) do episódio.
  - offline: upload pausa e mostra "Aguardando conexão"; retoma sozinho ao voltar online.
- Interações e navegação:
  - **Upload antecipado**: começa assim que o arquivo é escolhido (enquanto o criador preenche o resto). O episódio é criado como rascunho no primeiro "salvar" ou automaticamente ao iniciar o upload (`POST /creator/seasons/:seasonId/episodes` com `publish.mode='draft'`; status vai a `uploading`).
  - **Multipart com retomada**: partes de 8 MB, 3 em paralelo, retry exponencial por parte (até 5). Estado (`uploadId`, `assetId`, partes concluídas, fingerprint `nome+tamanho+lastModified`) salvo em IndexedDB. Se a aba fechar, ao voltar aparece `ResumeUploadBanner` "Upload de 'ep9.mp4' interrompido em 62% — Selecione o mesmo arquivo para retomar" (navegador não reabre arquivo sozinho); fingerprint confere → envia só partes faltantes.
  - Sair da página com upload ativo → `beforeunload` + Modal interno "O upload continua em segundo plano enquanto o Studio estiver aberto". Upload roda em um `UploadManager` global (Zustand) — navegar dentro do Studio não interrompe; indicador mini no header.
  - Agendamento: mínimo agora + 15 min, máximo +180 dias.
  - Publicar agora/agendar com upload ainda em andamento é permitido: episódio fica com "publicação pendente" e segue após processamento e moderação.
- Dados:
  - `GET /creator/novelas?status=draft,published&fields=id,title,coverUrl,seasons` → `Page<Novela>`
  - `GET /creator/seasons/:seasonId/next-number` → `{ number }` (adicionado ao 02)
  - `POST /uploads` `{ purpose: 'episode_video', fileName, mimeType, sizeBytes, durationSec, width, height }` → `UploadSession`
  - `PUT {parts[i].url}` (binário direto ao storage, ETag na resposta)
  - `POST /uploads/:uploadId/parts` `{ partNumbers: number[] }` → `{ parts: { partNumber; url }[] }` (renovar URLs)
  - `POST /uploads/:uploadId/complete` `{ parts: { partNumber; etag }[] }` → `MediaAsset`
  - `DELETE /uploads/:uploadId` → 204 (cancelar)
  - `POST /uploads` `{ purpose: 'episode_thumb' | 'subtitle' }` → `UploadSession`
  - `POST /creator/seasons/:seasonId/episodes` `{ kind, title, description, videoAssetId?, thumbnailAssetId?, subtitles: { assetId; language }[], autoCaptions: boolean, aiGenerated, access, price?, isTeaser, publish: { mode: 'now'|'schedule'|'draft'; at? }, rightsDeclared: boolean }` → `StudioEpisode`
- Critérios de aceite: upload de 1 GB sobrevive a queda de rede e a recarregar a página (com nova seleção do arquivo) sem reenviar partes concluídas; vídeo horizontal é recusado com mensagem clara; botão principal reflete o modo escolhido; teste Playwright "publicar episódio" cobre upload (mock MSW) → publicar → STU-17.

### STU-15 — Editar episódio
- Rota: `/studio/novelas/[novelaId]/episodios/[episodioId]`
- Modelo de referência: derivada (mesmo formulário de STU-14)
- Objetivo: alterar metadados, mídia e publicação de um episódio.
- Layout: igual STU-14 com dados preenchidos e diferenças: Destino somente leitura (mover de temporada via menu "Mover para temporada…"); bloco Vídeo mostra player 9:16 do vídeo atual + "Substituir vídeo" (gera novo upload e nova moderação; aviso); faixa de status no topo (StatusBadge + texto, ex.: "Publicado em 12/01 · 124,5 mil visualizações · Ver analytics"); botões finais conforme status: "Salvar alterações", "Despublicar", "Excluir episódio" (texto rosa).
- Componentes usados: os de STU-14 + VideoPlayer (hls.js, preview), StatusBanner.
- Estados: loading (skeleton) / vazio n/a / erro (404 → "Episódio não encontrado" + voltar; validações inline) / sucesso (toast "Episódio atualizado") / offline (somente leitura).
- Interações e navegação: substituir vídeo em episódio publicado → Modal "O vídeo atual continua no ar até o novo ser aprovado"; reprovado → faixa rosa com motivo e CTA "Corrigir e reenviar" (substituir vídeo ou editar campos e "Enviar para nova análise").
- Dados:
  - `GET /creator/episodes/:id` → `StudioEpisode`
  - `PATCH /creator/episodes/:id` `Partial<{ title; description; thumbnailAssetId; subtitles; aiGenerated; access; price; seasonId }>` → `StudioEpisode`
  - `POST /creator/episodes/:id/replace-video` `{ videoAssetId }` → `StudioEpisode`
  - `POST /creator/episodes/:id/resubmit` → `StudioEpisode` (status `in_review`)
- Critérios de aceite: só campos alterados são enviados; editar título de episódio publicado não muda status; substituir vídeo dispara novo ciclo processando → moderação.

### STU-16 — Ações do episódio (menu ⋯, agendar, despublicar, excluir)
- Rota: overlays em STU-09/STU-15 (sem rota própria; `?acao=agendar&ep=:id` para deep link)
- Modelo de referência: derivada (menu ⋯ do modelo 16)
- Objetivo: ações rápidas sobre um episódio.
- Layout: `DropdownMenu` (desktop) / `BottomSheet (menu)` (mobile) com itens por status:
  | Status | Itens |
  |---|---|
  | draft | Editar · Publicar agora · Agendar · Excluir |
  | uploading/processing | Ver status · Cancelar envio |
  | in_review | Ver status · Editar informações |
  | rejected | Ver motivo · Corrigir e reenviar · Excluir |
  | scheduled | Editar · Reagendar · Publicar agora · Cancelar agendamento (volta a rascunho) · Excluir |
  | published | Editar · Ver analytics · Ver como espectador · Copiar link · Despublicar |
  | unpublished | Editar · Republicar · Excluir |
  BottomSheet "Agendar episódio": DateTimePicker + resumo "Será publicado em sex, 02 de fev às 19:00 (horário de Brasília)" + "Confirmar agendamento".
  Modal "Despublicar 'O troco errado'?": "O episódio some do app; quem comprou perde acesso até você republicar." + "Despublicar".
  Modal "Excluir episódio": exige digitar o número ("08") para confirmar; publicado precisa ser despublicado antes.
- Componentes usados: DropdownMenu, BottomSheet (menu), BottomSheet, DateTimePicker, Modal (destructive), Toast (com Desfazer onde reversível).
- Estados: loading (spinner no botão de confirmação) / vazio n/a / erro (toast; `409 INVALID_TRANSITION` → recarrega o episódio) / sucesso (toast + badge atualiza otimista) / offline (itens desabilitados).
- Interações e navegação: "Ver como espectador" abre a tela de episódio do ESP em nova aba; "Copiar link" usa Web Share API quando disponível.
- Dados:
  - `POST /creator/episodes/:id/publish` → `Episode`
  - `POST /creator/episodes/:id/schedule` `{ scheduledAt: ISODate }` → `Episode`
  - `POST /creator/episodes/:id/unschedule` → `Episode`
  - `POST /creator/episodes/:id/unpublish` → `Episode`
  - `POST /creator/episodes/:id/republish` → `Episode`
  - `DELETE /creator/episodes/:id` → 204
  - `DELETE /uploads/:uploadId` (cancelar envio)
- Critérios de aceite: só transições válidas do diagrama §7.1 aparecem; despublicar e excluir sempre pedem confirmação nomeada.

### STU-17 — Status de processamento e moderação
- Rota: `/studio/novelas/[novelaId]/episodios/[episodioId]/status`
- Modelo de referência: derivada
- Objetivo: acompanhar o episódio de upload até publicação e entender reprovações.
- Layout: PageHeader "Status do episódio"; card do episódio (miniatura, título, novela/temporada); `StatusTimeline` vertical:
  1. Envio do vídeo (✓ / % atual)
  2. Processamento (transcodificação HLS, miniaturas) — barra de progresso + etapa
  3. Verificação automática (conteúdo/IA)
  4. Moderação ("Em análise — normalmente em até 24 h"; prazo vindo do backend)
  5. Publicação ("Publicado em…" / "Agendado para…" / "Aguardando você publicar")
  Em reprovação: card rosa "Reprovado na moderação" com motivo, política violada (link para diretrizes), trecho/timestamp quando houver ("aos 01:12") e botões "Corrigir e reenviar" (→ STU-15) e "Contestar decisão" (→ SOC-46 `/ajuda/decisoes/[decisionId]`, textarea ≤500).
  Em **restrição** (`age_restricted`): card âmbar "Restrito por idade — classificação ajustada para 16" com motivo + "Contestar" (SOC-46). Em **remoção por denúncia/direitos autorais** (`removed`): card rosa "Removido por denúncia" ou "Removido por notificação de direitos autorais" com motivo e link para STU-30 (contranotificação).
  Em falha de processamento: "Não foi possível processar o vídeo" + causa ("codec não suportado") + "Enviar outro arquivo".
- Componentes usados: PageHeader, EpisodeSummaryCard, StatusTimeline, ProgressBar, InfoCallout, Button, Modal, Textarea.
- Estados: loading (skeleton timeline) / vazio n/a / erro (retry) / sucesso (timeline completa com check verde e CTA "Ver episódio") / offline (último status em cache + "Atualizaremos quando voltar a conexão").
- Interações e navegação: atualização por realtime `episode.status_changed`, fallback polling 10 s enquanto não terminal; notificação push/in-app ao concluir (via SOC notificações).
- Dados:
  - `GET /creator/episodes/:id` → `StudioEpisode`
  - `GET /creator/episodes/:id/timeline` → `{ step: 'upload'|'processing'|'ai_check'|'review'|'publish'; status: 'done'|'active'|'pending'|'failed'; at?: ISODate; detail?: string }[]`
  - `POST /moderation/decisions/:decisionId/appeals` `{ message }` → `Appeal` (fluxo genérico SOC-46; `decisionId` vem de `StudioEpisode.moderation`)
- Critérios de aceite: criador sempre vê o motivo da reprovação, restrição ou remoção, com caminho para contestar; nenhuma etapa fica "ativa" para sempre sem texto explicativo (timeout > 24 h na moderação mostra "Está demorando mais que o normal").

---

## 5. Analytics

### STU-18 — Analytics do canal
- Rota: `/studio/analytics?periodo=28d&de=&ate=&metrica=views`
- Modelo de referência: derivada
- Objetivo: entender audiência, retenção e receita.
- Layout:
  1. AppHeader (studio); título "Analytics"; `RangeSelect` chips: 7 dias · 28 dias · 90 dias · 12 meses · Personalizado (DateRangePicker).
  2. `KpiTabs` (cards roláveis, um selecionado controla o gráfico): Visualizações · Tempo assistido (h) · Retenção média (%) · Conversão do paywall (%) · Seguidores ganhos · Receita (R$). Cada um com delta vs. período anterior.
  3. `LineChart` da métrica selecionada (eixo X datas, tooltip com valor e data; linha tracejada = período anterior).
  4. "Retenção por episódio": `BarChart` horizontal (Ep. 01…n da novela escolhida num select) mostrando % que assistiu até o fim + linha "queda entre episódios" (funil Ep1→Ep2→…).
  5. "Conversão do paywall": `FunnelChart` Viram o paywall → Escolheram opção → Pagaram (com split episódio vs. temporada).
  6. "Top episódios": lista ranqueada (miniatura, título, novela, views, retenção) → STU-20.
  7. "Por novela": tabela/lista (novela, views, receita, seguidores) → STU-19.
  8. "Audiência": origem do tráfego (Início, Descobrir, Busca, Seguindo, Link externo) em barras; horários de pico (heatmap opcional, fase 2).
- Componentes usados: RangeSelect, DateRangePicker, KpiCard/KpiTabs, LineChart, BarChart, FunnelChart, RankedList, DataTable, Select, ChartTooltip, ChartEmpty, Skeleton.
- Estados:
  - loading: skeleton de KPIs + retângulo do gráfico com shimmer.
  - vazio: canal sem dados no período → gráficos com estado "Sem dados neste período" e dica "Publique episódios para ver métricas".
  - erro: por bloco, com retry.
  - sucesso: gráficos; dados com latência mostram "Dados até hoje às 06:00".
  - offline: cache + banner.
- Interações e navegação: trocar range atualiza URL e todas as queries; tocar ponto do gráfico fixa tooltip; acessível: cada gráfico tem tabela alternativa ("Ver como tabela") para leitores de tela.
- Dados:
  - `GET /creator/analytics/overview?period=28d&from&to` → `AnalyticsOverview`
  - `GET /creator/analytics/novelas/:id/retention?seasonId&period` → `EpisodeRetention[]` (+ `nextEpisodeRate`, `avgWatchSec` — adicionados ao 02)
  - `GET /creator/analytics/funnel?period&novelaId?` → `{ paywallViews, optionSelected, checkouts, purchases, byOption: { episode, season }, conversionRate }` (canal; por novela: `/creator/analytics/novelas/:id/funnel`)
  - `GET /creator/analytics/traffic?period` → `{ source: 'home'|'discover'|'search'|'following'|'external'|'notification'; views: number }[]`
  - `GET /creator/analytics/novelas?period` → `{ novelaId; title; coverUrl; views; revenue; followersGained }[]`
- Critérios de aceite: todas as métricas respeitam o range; formatos pt-BR (1,2 mil; 3h 20min; R$ 1.234,56; 12,5%); gráficos legíveis em 375 px.

### STU-19 — Analytics da novela
- Rota: `/studio/analytics/[novelaId]?periodo=`
- Modelo de referência: derivada
- Objetivo: desempenho de uma novela específica.
- Layout: PageHeader com capa e título; RangeSelect; KPIs (views, tempo assistido, seguidores da novela, receita, conversão do paywall); LineChart; retenção por episódio (BarChart da temporada, SeasonSelect); funil do paywall da novela; tabela de episódios (nº, título, status, views, retenção, receita) ordenável.
- Componentes usados: os de STU-18 + SeasonSelect, DataTable ordenável.
- Estados: iguais a STU-18; novela sem episódios publicados → vazio "Publique o primeiro episódio para ver dados".
- Interações e navegação: linha da tabela → STU-20; atalho "Gerenciar novela" → STU-09; "Ajustar preços" → STU-12.
- Dados: `GET /creator/analytics/novelas/:id/overview?period` → `AnalyticsOverview & { episodes: EpisodeAnalyticsRow[] }`; `GET /creator/analytics/novelas/:id/retention?seasonId`; `GET /creator/analytics/novelas/:id/funnel?period`.
  `type EpisodeAnalyticsRow = { episodeId; number; title; status: EpisodeStatus; views; completionRate; revenue: Money }`
- Critérios de aceite: totais da novela batem com a soma da tabela de episódios (mock coerente).

### STU-20 — Analytics do episódio
- Rota: `/studio/analytics/[novelaId]/episodios/[episodioId]?periodo=`
- Modelo de referência: derivada
- Objetivo: entender um episódio (onde o público abandona).
- Layout: card do episódio; KPIs (views, tempo médio, % até o fim, % que foi ao próximo episódio, compras originadas, curtidas/comentários); `RetentionCurve` (área: % do público ao longo dos segundos do vídeo, marcadores de quedas acentuadas); LineChart de views por dia; comentários em destaque → STU-24 filtrado.
- Componentes usados: EpisodeSummaryCard, KpiCard, AreaChart (RetentionCurve), LineChart, CommentPreview.
- Estados: iguais a STU-18; episódio não publicado → "Este episódio ainda não foi publicado".
- Interações e navegação: tocar na curva mostra "aos 01:12 — 64% ainda assistindo"; "Editar episódio" → STU-15.
- Dados: `GET /creator/analytics/episodes/:id?period` → `{ kpis: Record<string, Kpi>; retentionCurve: { sec: number; pct: number }[]; daily: { date; views }[] }`.
- Critérios de aceite: curva com eixo X em mm:ss até a duração do episódio.

---

## 6. Ganhos

### STU-21 — Ganhos
- Rota: `/studio/ganhos?aba=vendas|saques`
- Modelo de referência: derivada
- Objetivo: ver saldo, vendas e sacar.
- Layout:
  1. AppHeader (studio); título "Ganhos".
  2. `BalanceCard` (gradiente roxo): "Disponível para saque" R$ 1.234,56 (botão olho para ocultar valores) + botão "Sacar via Pix" (→ STU-22); abaixo "Retido R$ 456,78 · libera em 12/02" com tooltip "Vendas ficam retidas durante o prazo de reembolso ao espectador ({holdDays} dias)" (`holdDays` e motivo vindos do backend; não fixar 30 nem 7) e "Total recebido R$ 9.876,00".
  3. Alerta se sem dados de recebimento / KYC pendente (CTA → STU-27).
  4. Mini gráfico de receita (últimos 28 dias) + link "Ver analytics de receita" → STU-18 `metrica=revenue`.
  5. Tabs: Vendas · Saques.
     - Vendas: filtros (período, novela, tipo episódio/temporada); lista agrupada por dia: "Temporada completa · Confusão na Feira T1" — bruto R$ 14,90 · taxa · **líquido** · badge Pendente/Disponível/Reembolsada.
     - Saques: lista (data, valor, chave mascarada, badge Solicitado/Processando/Pago (verde)/Falhou (rosa) com motivo).
  6. Botão "Extrato" (→ STU-23 `/studio/ganhos/historico`).
- Componentes usados: BalanceCard, Button, InfoCallout, Sparkline, Tabs, FilterBar, TransactionRow, StatusBadge, MoneyText, Skeleton, EmptyState.
- Estados:
  - loading: skeleton do saldo + 5 linhas.
  - vazio: sem vendas → EmptyState "Suas vendas aparecem aqui" + link "Configurar monetização" (→ STU-06/12); sem saques → "Nenhum saque ainda".
  - erro: saldo indisponível → card com retry (botão Sacar desabilitado).
  - sucesso: dados.
  - offline: cache + banner; "Sacar" desabilitado.
- Interações e navegação: "Sacar via Pix" desabilitado (com motivo) se disponível < mínimo, sem chave Pix, KYC não aprovado ou saque em andamento; linha de venda → detalhe em sheet (comprador anonimizado, data, item, valores).
- Dados:
  - `GET /creator/earnings` → `EarningsSummary` (`available`, `held`, `holdDays`, `holdReason`, `lifetime`, `minPayout`, `payoutFee`)
  - `GET /creator/ledger?type=sale&from&to&novelaId&kind&cursor` → `Page<LedgerEntry>`
  - `GET /creator/payouts?cursor` → `Page<Payout>`
- Critérios de aceite: todos os valores em centavos no contrato e formatados em BRL; saldo oculto persiste a preferência (UI, não sensível); bruto − taxa = líquido em cada linha.

### STU-22 — Solicitar saque
- Rota: `/studio/ganhos/saque`
- Modelo de referência: derivada (padrão de confirmação/sucesso dos modelos 08/09)
- Objetivo: transferir saldo disponível para a chave Pix cadastrada.
- Layout:
  1. PageHeader "Solicitar saque".
  2. "Disponível: R$ 1.234,56".
  3. `CurrencyInput` grande "Valor do saque" + chips "R$ 100" · "R$ 500" · "Tudo".
  4. Card destino: "Chave Pix (CPF) ***.456.789-**" + link "Alterar" (→ STU-27).
  5. Resumo: Valor · Taxa de saque (backend, ex. R$ 0,00) · **Você recebe**.
  6. Texto: "Pix cai em até 1 dia útil."
  7. Botão "Confirmar saque" → Modal de confirmação com resumo → sucesso.
  8. Tela de sucesso (mesma rota, estado): check verde "Saque solicitado!", valor, destino mascarado, previsão, botões "Ver saques" e "Voltar ao Studio". Quando o saque é pago, o detalhe em STU-21 › Saques mostra **comprovante** com ID da transação Pix (**E2E ID**, copiável), data/hora, valor, titular e banco de destino mascarados + "Baixar comprovante (PDF)".
- Componentes usados: PageHeader, CurrencyInput, Chip, DestinationCard, SummaryCard, Button, Modal, SuccessState.
- Estados: loading (saldo) / vazio (saldo < mínimo → texto "Saque mínimo de R$ 20,00" e botão desabilitado; valor mínimo vem de `minPayout`) / erro (`422 INSUFFICIENT_BALANCE`, `KYC_REQUIRED`, `PAYOUT_IN_PROGRESS` com mensagens próprias; erro de rede → nada é cobrado, "Tentar novamente") / sucesso (tela acima) / offline (botão desabilitado).
- Interações e navegação: requisição com `Idempotency-Key` (UUID gerado ao abrir a tela) para evitar saque duplicado em duplo toque/retry; botão desabilitado após o primeiro envio.
- Dados:
  - `GET /creator/earnings` → `Earnings`
  - `POST /creator/payouts` `{ amountCents }` + header `Idempotency-Key` → `Payout`
  - `GET /creator/payouts/:id` → `Payout` (com `e2eId`, `paidAt`); `GET /creator/payouts/:id/receipt` → PDF (adicionado ao 02 §7.17)
- Critérios de aceite: impossível solicitar valor > disponível ou < mínimo; duplo clique gera um único saque; o saque aparece em STU-21 › Saques com status "Solicitado".

### STU-23 — Extrato
- Rota: `/studio/ganhos/historico?mes=2026-12` (02 §3.3)
- Modelo de referência: derivada
- Objetivo: visão contábil mensal (entradas, taxas, saques) e exportação.
- Layout: seletor de mês; resumo (vendas brutas, taxas, reembolsos, saques, saldo final); lista cronológica de lançamentos (crédito verde/débito neutro); botões "Exportar CSV" e "Exportar PDF"; link "Informe de rendimentos" (anual, quando disponível).
- Componentes usados: MonthPicker, SummaryCard, LedgerRow, Button, Toast.
- Estados: loading (skeleton) / vazio ("Sem movimentações em dezembro") / erro (retry) / sucesso / offline (cache; exportar desabilitado).
- Interações e navegação: exportar → `GET` com `Accept: text/csv|application/pdf` → download via blob; nome `trama-extrato-2026-12.csv`.
- Dados: `GET /creator/ledger/statement?month=YYYY-MM` → `{ summary: { gross; fees; refunds; payouts; closingBalance }; entries: { id; date; type: 'sale'|'fee'|'refund'|'payout'|'adjustment'; description; amount: Money }[] }`; `GET /creator/ledger/statement/export?month&format=csv|pdf` → arquivo.
- Critérios de aceite: soma dos lançamentos = saldo final do resumo.

---

## 7. Comunidade, canal e configurações

### STU-24 — Comentários do criador
- Rota: `/studio/comentarios?novela=&status=`
- Modelo de referência: derivada (componentes de comentário do SOC)
- Objetivo: moderar comentários de todos os episódios do canal.
- Layout: título "Comentários"; filtros: novela (select), episódio, chips Todos · Não respondidos · Fixados · Denunciados/Ocultos; busca; lista de `CommentItem` (avatar, nome, texto, "Ep. 02 · A cliente misteriosa", tempo, curtidas) com ações: Responder, ❤ Curtir como criador, Fixar (máx. 1 por episódio), Ocultar, Bloquear usuário, Denunciar.
- Componentes usados: Select, FilterChips, SearchBar, CommentItem e CommentComposer (de SOC), DropdownMenu, Modal, Toast, EmptyState.
- Estados: loading (skeleton) / vazio ("Nenhum comentário ainda") / erro (retry) / sucesso / offline (leitura).
- Interações e navegação: responder inline (resposta marcada com selo "Criador"); fixar substitui o fixado anterior com aviso; ocultar tem "Desfazer"; tocar no episódio → página do episódio (ESP).
- Dados (contratos de comentário definidos em SOC; aqui escopo do criador):
  - `GET /creator/comments?novelaId&episodeId&filter=all|unanswered|pinned|hidden&q&cursor` → `Page<Comment>`
  - `POST /episodes/:episodeId/comments` `{ body, parentId, asChannel: true }` → `Comment` (ver SOC-01)
  - `POST`/`DELETE /comments/:id/pin`
  - `POST`/`DELETE /comments/:id/hide`
  - `POST /comments/:id/like?as=channel`
  - `POST /creator/blocks` `{ userId }` → 204
- Critérios de aceite: comentário oculto some para o público mas continua visível ao criador com tag "Oculto"; 1 fixado por episódio.

### STU-25 — Mensagens do criador (inbox)
- Rota: `/studio/mensagens` e `/studio/mensagens/[conversationId]`
- Modelo de referência: `11-chat-criador.jpeg` (visão do criador) — **telas definidas em SOC**; aqui só o que muda no Studio.
- Objetivo: responder espectadores como canal.
- Layout: reutiliza Inbox e Chat do SOC com: identidade = canal (avatar/nome do canal); filtros Todas · Não lidas · Compradores (quem comprou episódios) · Solicitações; ação "Anexar teaser/episódio" abre seletor das próprias novelas (cartão de mídia como no modelo 11); respostas rápidas salvas (fase 2).
- Componentes usados: ver SOC (ConversationList, ChatThread, MessageComposer) + EpisodeAttachmentPicker.
- Estados: ver SOC.
- Interações e navegação: ver SOC; "Quem pode enviar mensagens ao canal" configurado em STU-26.
- Dados: `GET /conversations?as=channel&filter=all|unread|buyers|request&cursor` (mesmo contrato `Conversation`); envio/realtime conforme SOC.
- Critérios de aceite: criador consegue alternar entre inbox pessoal (SOC) e inbox do canal sem misturar conversas.

### STU-26 — Configurações do canal
- Rota: `/studio/configuracoes`
- Modelo de referência: derivada (padrão de lista agrupada do modelo 13)
- Objetivo: editar canal e preferências de criador.
- Layout: lista agrupada (`SettingsGroup`, como modelo 13):
  - CANAL: Editar perfil do canal (rota `/studio/canal`, formulário de STU-01 em modo edição: avatar, nome, @ — troca limitada a 1 vez a cada 30 dias, categoria, sobre, capa) · Ver canal público (ESP).
  - RECEBIMENTOS: Dados de recebimento e verificação (→ STU-27) · Extrato (→ STU-23).
  - COMUNIDADE: Quem pode comentar (Todos / Seguidores / Ninguém, padrão por canal) · Quem pode enviar mensagens ao canal (Todos / Seguidores / Compradores / Ninguém) · Filtro de palavras (TagInput) · Usuários bloqueados.
  - NOTIFICAÇÕES DO STUDIO: toggles — Episódio processado/aprovado, Episódio reprovado (sempre ligado, desabilitado), Novas vendas, Saque pago, Novos comentários, Novos seguidores, Resumo semanal por e-mail.
  - PADRÕES DE PUBLICAÇÃO: Produzida com IA ligado por padrão · Episódios grátis iniciais padrão · Horário padrão de agendamento.
  - LEGAL: Termos do Criador (versão aceita + data) · Diretrizes da comunidade · **Status da conta e remoções** (→ STU-30, com contador de casos abertos).
  - Botão contorno rosa "Desativar canal" (Modal com consequências; exige digitar @).
- Componentes usados: SettingsGroup, SettingsRow, ToggleRow, RadioGroup (sheet), TagInput, Modal, Toast.
- Estados: loading (skeleton) / vazio n/a / erro (por linha; toggle volta ao estado anterior em falha) / sucesso (salvamento imediato por linha, toast discreto) / offline (somente leitura).
- Interações e navegação: cada alteração salva na hora (otimista com rollback).
- Dados:
  - `GET /creator/me` / `PATCH /creator/channel`
  - `GET /creator/settings` → `{ comments: 'all'|'followers'|'none'; messages: 'all'|'followers'|'buyers'|'none'; blockedWords: string[]; notifications: Record<string, boolean>; defaults: { aiGenerated: boolean; freeEpisodes: number; scheduleTime: string } }`
  - `PATCH /creator/settings` (parcial) → mesmo tipo
  - `GET /creator/blocks` / `DELETE /creator/blocks/:userId`
  - `POST /creator/channel/deactivate` `{ confirmHandle }` → 204
- Critérios de aceite: configurações da conta pessoal (e-mail, senha) não aparecem aqui — ver SOC; padrões de publicação pré-preenchem STU-07/12/14.

### STU-27 — Dados de recebimento e verificação
- Rota: `/studio/configuracoes/recebimentos`
- Modelo de referência: derivada (mesmo formulário de STU-03)
- Objetivo: ver/alterar destino de pagamento e status de KYC após o onboarding.
- Layout: card resumo (tipo de pessoa, documento mascarado, destino mascarado, status "Verificado" verde / "Em análise" / "Reprovado" rosa); botão "Alterar dados" → formulário de STU-03 (vazio — dados sensíveis nunca são devolvidos em claro); card de KYC com status e "Verificar identidade"/"Tentar de novo".
- Componentes usados: os de STU-03 + SummaryCard.
- Estados: loading / vazio ("Nenhum dado de recebimento" + "Cadastrar") / erro / sucesso ("Dados atualizados. Novos saques irão para ***") / offline (somente leitura).
- Interações e navegação: alterar dados com saque em andamento → aviso "Saques já solicitados usam os dados antigos"; alteração pode exigir reautenticação (backend `401 STEP_UP_REQUIRED` → fluxo de confirmação de senha/código definido em SOC/ARQ).
- Dados: `GET /creator/payout-account` → `{ personType; legalName; documentMasked; method; destinationMasked; status }`; `PUT /creator/payout-account`; `POST /creator/kyc/session`; `GET /creator/kyc/status`.
- Critérios de aceite: mesmas regras de dados sensíveis de §0.3.

### STU-28 — Notificações do Studio
- Rota: `/studio/notificacoes`
- Modelo de referência: `06-notificacoes.jpeg` — **tela definida em SOC**; no Studio usa filtros próprios.
- Objetivo: eventos do criador.
- Layout: componente de notificações do SOC com chips Todas · Episódios · Vendas · Comunidade; agrupamento Hoje/Ontem.
- Componentes usados: ver SOC.
- Estados: ver SOC.
- Interações e navegação: tipos e destinos — `episode_approved` → STU-09; `episode_rejected` → STU-17; `episode_published` (agendado saiu) → STU-09; `sale` → STU-21; `payout_paid`/`payout_failed` → STU-21 aba Saques; `comment` → STU-24; `follower` → STU-18; `message` → STU-25; `kyc_approved`/`kyc_rejected` → STU-27.
- Dados: `GET /notifications?scope=studio&group&cursor` (contrato SOC).
- Critérios de aceite: sino do AppHeader (studio) mostra só notificações `scope=studio`.

---

## 7b. Classificação e conformidade *(telas novas — revisão cruzada, 06 §4)*

### STU-29 — Autoclassificação indicativa
- Rota: `/studio/novelas/[novelaId]/classificacao` (novela existente) · sheet `?sheet=classificacao` dentro de STU-07 (novela nova, ainda sem id).
- Modelo de referência: derivada (questionário em passos no padrão do `Stepper` do modelo 14).
- Objetivo: o criador autoclassifica a novela segundo o Guia Prático de Classificação Indicativa (ClassInd/MJSP), gerando faixa (L, 6, 10, 12, 14, 16, 18) e descritores de conteúdo exigidos em card, página e player (estudo legal §4, P0).
- Layout (de cima p/ baixo):
  1. PageHeader "Classificação indicativa" + texto curto "Responda sobre o que aparece na novela. A faixa é calculada automaticamente e pode ser revista pela moderação."
  2. `Stepper` 3 passos (um tema por passo, perguntas vindas do backend):
     - **Violência** (ex.: "Há lutas ou agressões?" Não · Leve, sem sangue · Com ferimentos visíveis · Intensa/gráfica).
     - **Sexo e nudez** (Não · Insinuação/beijos · Nudez não erótica · Relação sexual sugerida · Explícito — este último mostra `InfoCallout (danger)` "Conteúdo sexual explícito não é permitido na TRAMA").
     - **Drogas** (Não · Menção · Uso de lícitas · Uso de ilícitas) + **Outros temas sensíveis**: linguagem imprópria, medo/terror, temas como suicídio ou autolesão (`Radio` por pergunta).
  3. Painel de resultado (sticky no desktop, fim do fluxo no mobile): `RatingBadge` grande + texto oficial ("Não recomendado para menores de 14 anos") + descritores gerados ("Violência", "Linguagem imprópria") + "Por que essa faixa?" (lista das respostas que pesaram).
  4. `ConsentCheckbox` obrigatório "Declaro que as respostas refletem o conteúdo da novela. Classificação incorreta pode levar a restrição ou remoção."
  5. Botão primário "Salvar classificação"; secundário "Voltar".
- Componentes usados: PageHeader, Stepper, Radio (grupo), InfoCallout, RatingBadge, Badge (descritor), ConsentCheckbox, Button, BottomSheet (mobile).
- Estados:
  - loading: skeleton das perguntas (`GET /rating/questionnaire`).
  - vazio: n/a.
  - erro: falha ao carregar questionário → retry e botão desabilitado; falha ao salvar → toast mantendo respostas.
  - sucesso: toast "Classificação salva: 14 anos" e volta a STU-07/STU-10 com o `RatingBadge` atualizado.
  - offline: somente leitura.
  - faixa alterada pela moderação (`ratingSource='moderation'`): banner âmbar "A moderação ajustou para 16 anos" + motivo + "Contestar" (SOC-46).
- Interações e navegação: a faixa é **calculada pelo backend** a partir das respostas (`POST /rating/compute` a cada mudança, debounce 300 ms) — o front não contém a matriz; mudar respostas de novela publicada para faixa **menor** exige revisão (badge "Em revisão") enquanto a faixa anterior segue valendo; para faixa maior vale imediatamente.
- Dados (endpoints + tipos):
  - `GET /rating/questionnaire?version=` → `{ version, sections: { id, title, questions: { id, text, options: { id, label, blocking?: boolean }[] }[] }[] }`
  - `POST /rating/compute` `{ answers: Record<questionId, optionId> }` → `{ ageRating: AgeRating; contentDescriptors: string[]; reasons: string[]; blocked?: boolean }`
  - `PUT /creator/novelas/:id/rating` `{ questionnaireVersion, answers, declarationAccepted: true }` → `Novela` (`ageRating`, `contentDescriptors`, `ratingSource:'self'|'moderation'`, `ratingStatus:'active'|'in_review'`) (adicionados ao 02 §7.17)
- Critérios de aceite: nenhuma novela pode ser criada/publicada sem classificação; faixas incluem **6 anos**; descritores aparecem no card/página/player (ESP-13/14); respostas "explícito" bloqueiam publicação; versão do questionário registrada.

### STU-30 — Status da conta, remoções e contranotificação
- Rota: `/studio/status` (visão geral) · `/studio/status/[caseId]` (detalhe do caso / contranotificação).
- Modelo de referência: derivada (lista no padrão do modelo 13 + timeline de STU-17).
- Objetivo: transparência sobre a situação do canal (avisos, restrições, remoções) e defesa do criador, incluindo **contranotificação** de direitos autorais (estudo legal §7, P0).
- Layout (de cima p/ baixo):
  1. AppHeader (studio); título "Status da conta".
  2. Card de situação: `Badge` "Em dia" (verde) / "Com avisos" (âmbar) / "Monetização suspensa" / "Canal suspenso" (rosa) + texto do que isso significa e até quando.
  3. Lista "Casos": cada linha com tipo (Denúncia · Direitos autorais · Classificação ajustada · Revisão automática), conteúdo afetado (miniatura + título), ação ("Removido por denúncia", "Restrito por idade", "Removido por notificação de direitos autorais"), data e status (Aberto · Contestado · Revertido · Mantido).
  4. **Detalhe** (`/studio/status/[caseId]`): o que aconteceu, regra/fundamento, para direitos autorais: dados do notificante que o backend puder expor (nome/organização), obra alegada, protocolo; `StatusTimeline`; ações:
     - Moderação comum → **Contestar decisão** (→ SOC-46).
     - Direitos autorais → **Enviar contranotificação**: formulário com `Textarea` "Por que o conteúdo não infringe" (≥ 50 caracteres), opções "Tenho licença/autorização" · "A obra é minha" · "Uso permitido por lei (citação, paródia)" · "Outro"; anexos (`UploadDropzone`: contratos, licenças, comprovantes de autoria/geração); dados de contato (pré-preenchidos do canal); `ConsentCheckbox` obrigatórios: "Declaro, sob as penas da lei, que as informações são verdadeiras" e "Concordo que meus dados de contato sejam compartilhados com o notificante"; botão **Enviar contranotificação**.
- Componentes usados: AppHeader (studio), Badge, SettingsRow, StatusTimeline, InfoCallout, Textarea, Radio (grupo), UploadDropzone, ConsentCheckbox, Button, ProtocolCard, EmptyState.
- Estados:
  - loading: skeleton do card + 3 linhas.
  - vazio: "Nenhum caso. Seu canal está em dia." (ícone `ShieldCheck`).
  - erro: retry; envio com falha → toast mantendo texto e anexos.
  - sucesso: `ProtocolCard` "Contranotificação CNT-… enviada" + "O conteúdo pode ser restabelecido após análise" (prazo vindo do backend).
  - offline: somente leitura.
  - prazo encerrado: botão oculto + texto com a data em que encerrou.
- Interações e navegação: entradas por notificação `moderation_decision`/`copyright_takedown` (STU-28), STU-17 e STU-26 › LEGAL; contador de casos abertos no menu do Studio.
- Dados (endpoints + tipos):
  - `GET /creator/account-status` → `{ standing: 'good'|'warning'|'monetization_suspended'|'suspended'; until?; openCases: number }`
  - `GET /creator/cases?cursor` → `Page<ModerationCase>`; `GET /creator/cases/:id` → `ModerationCase { id, kind: 'report'|'copyright'|'rating'|'automated', target, action, rule, decisionId, copyrightNoticeId?, status, deadline?, timeline }`
  - `POST /copyright/notices/:id/counter-notices` `{ reason, basis, details, attachmentIds, contact, declarations }` → `{ id, protocol, status }`
  - contestação comum → `POST /moderation/decisions/:id/appeals` (SOC-46) (todos adicionados ao 02 §6.1/§7.17)
- Critérios de aceite: todo conteúdo removido/restrito do canal aparece aqui com motivo; contranotificação disponível em todo caso de direitos autorais dentro do prazo; declarações desmarcadas por padrão; protocolo exibido.

---

## 8. Mapa de rotas

| ID | Rota | Aba ativa |
|---|---|---|
| STU-01..04 | `/studio/comecar/{perfil,direitos,recebimentos,concluido}` (entrada `/studio/comecar`) | Studio |
| STU-05 | `/studio` | Studio |
| STU-06 | `/studio/novelas` | Novelas |
| STU-07/08 | `/studio/novelas/nova` | Novelas |
| STU-09 | `/studio/novelas/[novelaId]` | Novelas |
| STU-10 | `/studio/novelas/[novelaId]/detalhes` | Novelas |
| STU-11 | `/studio/novelas/[novelaId]/personagens` | Novelas |
| STU-29 | `/studio/novelas/[novelaId]/classificacao` (+ sheet `?sheet=classificacao` em STU-07) | Novelas |
| STU-12 | `/studio/novelas/[novelaId]/monetizacao` | Novelas |
| STU-13 | `/studio/novelas/[novelaId]/temporadas` | Novelas |
| STU-14 | `/studio/novelas/[novelaId]/episodios/novo` (entrada `/studio/publicar`) | Publicar |
| STU-15 | `/studio/novelas/[novelaId]/episodios/[episodioId]` | Novelas |
| STU-16 | overlay | — |
| STU-17 | `/studio/novelas/[novelaId]/episodios/[episodioId]/status` | Novelas |
| STU-18 | `/studio/analytics` | Analytics |
| STU-19 | `/studio/analytics/[novelaId]` | Analytics |
| STU-20 | `/studio/analytics/[novelaId]/episodios/[episodioId]` | Analytics |
| STU-21 | `/studio/ganhos` | Ganhos |
| STU-22 | `/studio/ganhos/saque` | Ganhos |
| STU-23 | `/studio/ganhos/historico` | Ganhos |
| STU-30 | `/studio/status` · `/studio/status/[caseId]` | Studio |
| STU-24 | `/studio/comentarios` | Studio (sidebar no desktop) |
| STU-25 | `/studio/mensagens[/id]` | Studio |
| STU-26 | `/studio/configuracoes` (editar canal: `/studio/canal`) | Studio |
| STU-27 | `/studio/configuracoes/recebimentos` | Studio |
| STU-28 | `/studio/notificacoes` | — |

---

## 9. Diagramas

### 9.1 Ciclo de vida do episódio
```mermaid
stateDiagram-v2
    [*] --> draft: criar episódio
    draft --> uploading: escolher vídeo
    uploading --> uploading: pausar/retomar
    uploading --> draft: cancelar envio
    uploading --> processing: upload completo
    processing --> failed: erro de transcodificação
    failed --> uploading: enviar outro arquivo
    processing --> in_review: HLS + miniaturas prontos
    in_review --> rejected: reprovado na moderação
    rejected --> in_review: corrigir e reenviar / contestar
    rejected --> [*]: excluir
    in_review --> draft: aprovado sem publicação definida
    in_review --> scheduled: aprovado + data futura
    in_review --> published: aprovado + publicar agora
    draft --> scheduled: agendar (exige vídeo aprovado)
    draft --> published: publicar agora (exige vídeo aprovado)
    scheduled --> published: data/hora atingida
    scheduled --> draft: cancelar agendamento
    published --> unpublished: despublicar
    unpublished --> published: republicar
    unpublished --> [*]: excluir
    draft --> [*]: excluir
    published --> processing: substituir vídeo (versão nova; atual segue no ar)
    published --> age_restricted: moderação ajusta classificação
    age_restricted --> published: contestação aceita
    published --> removed: removido por denúncia / direitos autorais
    removed --> published: contestação ou contranotificação aceita
```
Regra de UI: publicar/agendar escolhido antes da aprovação vira **intenção** (`publish.mode`) aplicada automaticamente quando a moderação aprova.

### 9.2 Jornada do criador
```mermaid
flowchart LR
    A[Perfil do espectador ESP] -->|"Começar a criar"| B{Tem canal?}
    B -- não --> C[STU-01 Perfil]
    C --> D[STU-02 Direitos]
    D --> E[STU-03 Recebimentos]
    E -->|Concluir ou Configurar depois| F[STU-04 Canal criado]
    B -- sim --> G[STU-05 Dashboard]
    F -->|Criar minha primeira novela| H[STU-07 Nova novela]
    F -->|Ir para o Studio| G
    G --> H
    H -->|Criar novela| I[STU-09 Gerenciar novela - vazia]
    I -->|+ Episódio| J[STU-14 Publicar episódio]
    J -->|upload + publicar/agendar| K[STU-17 Processando / Moderação]
    K -->|aprovado| L[Episódio publicado]
    K -->|reprovado| M[STU-15 Corrigir e reenviar]
    M --> K
    L --> N[STU-18 Analytics]
    L --> O[STU-12 Monetização]
    O --> P[STU-21 Ganhos]
    P --> Q[STU-22 Saque via Pix]
    E -.->|pendente| R[STU-27 Recebimentos] -.-> Q
```

---

## 10. Regras de validação (Zod)

| Campo | Regra | Mensagem |
|---|---|---|
| Nome do canal | obrigatório, 3–40 chars, trim | "Use de 3 a 40 caracteres" |
| @usuário | 3–24, `^[a-z0-9._]+$`, não começa/termina com ".", sem ".." , não reservado (trama, studio, admin, suporte…), disponível | "Use letras minúsculas, números, ponto ou _" / "Este nome já está em uso" |
| Categoria | um dos `Genre` | "Escolha uma categoria" |
| Sobre o canal | 0–160 | contador fica rosa ao passar de 150 |
| Avatar | obrigatório; JPG/PNG/WebP; ≤5 MB; ≥400×400; recorte 1:1 | "Imagem muito pequena (mín. 400×400)" |
| Capa do canal | opcional; ≤8 MB; ≥1600×900; 16:9 | — |
| Aceites (Etapa 2) | 3 checkboxes `true` | "Aceite para continuar" |
| CPF | 11 dígitos + DV válido; maior de 18 anos pela data de nascimento | "CPF inválido" / "É preciso ter 18 anos ou mais" |
| CNPJ | 14 dígitos + DV válido | "CNPJ inválido" |
| Chave Pix | conforme tipo: CPF/CNPJ (DV), e-mail (RFC), celular `+55` 10–11 dígitos, aleatória UUID v4 | "Chave Pix inválida para o tipo escolhido" |
| Conta bancária | banco da lista; agência 4 dígitos; conta 1–12 dígitos + dígito | — |
| Título da novela | obrigatório, 2–60 | — |
| Gênero, idioma, formato | obrigatórios (enum) | — |
| Classificação indicativa | obrigatória p/ criar: questionário STU-29 concluído (`ageRating` ∈ L,6,10,12,14,16,18 + `contentDescriptors`) | "Classifique sua novela para publicar" |
| Sinopse | obrigatória p/ criar (≥30), ≤500; rascunho aceita vazia | "Conte um pouco mais (mín. 30 caracteres)" |
| Capa da novela (pôster) | obrigatória p/ criar; 2:3; ≥1000×1500; ≤8 MB (capa 16:9 opcional para o hero) | — |
| Declaração de direitos | `declareRights: true` implícito ao clicar "Criar novela" | — |
| Personagem | nome 1–40 único na novela; descrição ≤200; ≤5 apelidos de ≤30; máx. 20 por novela | — |
| Título da temporada | 0–40 | — |
| Vídeo do episódio | MP4/MOV (H.264/HEVC); vertical (altura > largura, proporção 9:16 ±2%); ≥720×1280; 15 s–10 min; ≤2 GB | "O vídeo precisa ser vertical (9:16)" |
| Miniatura | JPG/PNG/WebP; 9:16; ≥720×1280; ≤5 MB | — |
| Título do episódio | 2–80 | — |
| Número do episódio | derivado da posição (somente leitura) | — |
| Descrição | 0–1000 | — |
| Legendas | .vtt/.srt ≤1 MB; 1 por idioma | "Já existe legenda em Português" |
| Agendamento | ≥ agora + 15 min; ≤ +180 dias; fuso America/Sao_Paulo | "Escolha um horário pelo menos 15 min à frente" |
| Direitos do episódio | checkbox `true` para publicar/agendar | — |
| Episódios grátis | inteiro 0 – total de episódios da temporada | — |
| Preço por episódio | `limits.minEpisodePrice`–`maxEpisodePrice` (mock: R$ 0,99–R$ 19,90), múltiplo de 10 centavos | — |
| Preço da temporada | opcional; > preço de 1 episódio e < soma dos episódios pagos | "O preço da temporada deve ser menor que comprar episódio por episódio" |
| Valor do saque | ≥ `minPayout`; ≤ `available`; centavos inteiros | "Saldo insuficiente" |
| Contestação | 20–500 | — |

Padrões: validação no blur e no submit (RHF `mode: 'onTouched'`); erro some ao corrigir; foco vai para o primeiro campo inválido; erros do backend (`fields`) aplicados via `setError`. Schemas compartilhados entre form e mock MSW.

---

## 11. Componentes novos (a adicionar ao design system 01)

> **Revisão cruzada (06 §2):** sinônimos renomeados para o nome do 01 (`StudioHeader` → `AppHeader (studio)`, `OnboardingHeader` → `AppHeader (focus)`, `BottomNavStudio` → `BottomNav (studio)`, `AvatarUpload`/`CoverUpload` → `CoverPicker`, `VideoDropzone` → `UploadDropzone`, `SwitchRow` → `ToggleRow`, `NoticeCard` → `InfoCallout`, `EpisodeManageRow` → `EpisodeRow (studio)`, `ActionSheet` → `BottomSheet (menu)`, `Dialog`/`Sheet` → `Modal`/`BottomSheet`, `SegmentedControl` → `Tabs (segmented)`); os novos de fato estão no 01 §4.7/§9.

| Componente | Uso | Base / lib |
|---|---|---|
| `Stepper` (horizontal, ícones) | STU-01..03 | próprio; `aria-current="step"` |
| `AppHeader (studio)`, `AppHeader (focus)`, `BottomNav (studio)`/`StudioSidebar` | shell | próprio |
| `CoverPicker (avatar)`, `CoverPicker`, `ImageCropper` | canal, novela, personagem | `react-easy-crop` |
| `HandleField` (prefixo @ + disponibilidade) | STU-01/26 | Input + TanStack Query debounce |
| `MaskedInput` (CPF/CNPJ/telefone/data/agência) | STU-03/27 | `react-imask` |
| `CurrencyInput` (BRL, centavos) | STU-12/22 | `react-imask` + `Intl` |
| `NumberStepper` (−/+) | grátis iniciais | próprio |
| `Tabs (segmented)` | PF/PJ, Pix/conta, tipo de episódio | Radix ToggleGroup |
| `ToggleRow` ("Produzida com IA") | STU-07/14 | Radix Switch |
| `InfoCallout` (danger/warning/info) | declaração de direitos, alertas | próprio |
| `StatusBadge` (publicada, agendado, rascunho, processando, em moderação, reprovado, despublicado, falhou, pendente, pago, **removido**, **restrito por idade**) | listas | próprio, tokens de cor |
| `SortableList` + `DragHandle` | episódios, temporadas, personagens | `@dnd-kit/core` + `@dnd-kit/sortable` (pointer, touch, teclado, anúncios ARIA) |
| `EpisodeRow (studio)`, `NovelaListItem`, `NovelaCard`, `CharacterCard`, `SeasonRow` | listas | próprio |
| `UploadDropzone` + `UploadProgress` + `UploadManager` (Zustand) + `ResumeUploadBanner` | STU-14/15 | `react-dropzone`; multipart próprio sobre `fetch` + IndexedDB (`idb-keyval`) |
| `ThumbnailPicker` (quadros do vídeo) | STU-14 | `<video>` + canvas |
| `SubtitleList` | STU-14 | próprio |
| `DateTimePicker` / `DateRangePicker` / `MonthPicker` | agendar, analytics, extrato | `react-day-picker` + `date-fns` (locale pt-BR, `date-fns-tz`) em Popover/BottomSheet |
| `StatusTimeline` | STU-17 | próprio |
| `KpiCard` / `KpiTabs` / `Sparkline` | dashboard, analytics | Recharts |
| `LineChart`, `AreaChart` (RetentionCurve), `BarChart`, `FunnelChart`, `ChartTooltip`, `ChartEmpty` | analytics | **Recharts** (lazy import por rota) + tabela alternativa acessível |
| `DataTable` ordenável | analytics, extrato | TanStack Table |
| `PaywallModal (preview)` | STU-12 | **compartilhado com SOC** (prop `mode="preview"`) |
| `BalanceCard`, `TransactionRow`, `LedgerRow`, `MoneyText` | ganhos | próprio |
| `BottomSheet (menu)` | menu ⋯ mobile | Radix Dialog/Vaul |
| `StickyActionBar` | formulários de edição | próprio |
| `TagInput` | apelidos, palavras bloqueadas | próprio |
| `RatingBadge` (L/6/10/12/14/16/18) + descritores, `ConsentCheckbox`, `ProtocolCard` | STU-07/29/30 | compartilhados com ESP/SOC |

---

## 12. Mocks (MSW) e testes específicos do Studio
- Handlers em `src/mocks/handlers/studio/*.ts` cobrindo todos os endpoints acima; fixtures com o universo dos modelos: canal "Universo da Feira" (@universodafeira, Humor), novelas "Confusão na Feira" (publicada, T1 com Ep. 01–10 contínuos: 7 publicados, 1 agendado 02/02 19:00, 1 rascunho, 1 reprovado) e "Drama no Mercadinho" (rascunho, Comédia, 12 anos).
- Simuladores: `handle-availability` retorna indisponível para `zelimao`; upload multipart simulado com progresso e falha aleatória de parte (flag `?mockFail=upload`); transição automática `processing → in_review → published` em 10 s via realtime mock.
- Playwright: (1) onboarding completo STU-01→04; (2) criar novela → publicar episódio com upload → status publicado; (3) reordenar episódios por teclado; (4) solicitar saque com duplo clique gera 1 saque.
- Vitest: validadores CPF/CNPJ/Pix, cálculo de preço da temporada/"Você recebe", máquina de estados do episódio (transições permitidas por status → itens do menu STU-16).
