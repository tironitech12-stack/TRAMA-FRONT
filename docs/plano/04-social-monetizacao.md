# TRAMA — Plano 04: Social & Monetização

> Responsável: Agente Social & Monetização. Segue `00-briefing-base.md`.
> Escopo: comentários, mensagens (inbox/chat), notificações, compartilhar, denúncias, paywall, pagamento (Pix/cartão), compras, Premium, configurações.
> Fora do escopo (só referência): Início, Descobrir, Novela, Player, Perfil → **ver ESP**; tudo do criador → **ver STU**.

## 0. Convenções deste plano

### 0.1 Rotas (App Router) — alinhadas ao 02 §3 na revisão cruzada
| Área | Rota / gatilho |
|---|---|
| Comentários | `/assistir/[slug]/[episodio]/comentarios?c=<commentId>` — sheet interceptado (`@sheet`) sobre o player |
| Mensagens | `/inbox?aba=principal\|pedidos`, `/inbox/novo?para=@handle`, `/inbox/[conversationId]` |
| Notificações | `/notificacoes?aba=todas\|novelas\|interacoes` |
| Compartilhar | `/compartilhar/[tipo]/[id]` (Web Share nativo; fallback sheet interceptado) |
| Denúncia | `/denunciar/[tipo]/[id]` (`tipo` = `episodio`\|`novela`\|`comentario`\|`usuario`\|`canal`\|`mensagem`; **pública**, funciona sem login), `/denunciar/enviada?protocolo=`, `/denuncias/acompanhar` (SOC-40) |
| Paywall | `/novela/[slug]/desbloquear?ep=<episodeId>` — modal interceptado (`@modal`); controlado pelo `paywallStore` |
| Pagamento | `/pagamento/[checkoutId]` + `/pix`, `/cartao`, `/processando`, `/aprovado`, `/falhou` |
| Compras | `/compras`, `/compras/[purchaseId]`, `/compras/[purchaseId]/reembolso` (SOC-39) |
| Premium | `/premium` — **atrás da flag `premium` (desligada no MVP; decisão pendente 06 §6)** |
| Configurações | `/configuracoes` + subpáginas do 02 §3.5 (`/conta`, `/idioma`, `/privacidade`, `/mensagens`, `/bloqueados`, `/notificacoes`, `/reproducao`, `/acessibilidade`, `/metodos-pagamento`, `/sessoes`, `/excluir-conta`) + novas `/privacidade-dados` (SOC-42), `/denuncias` (SOC-43), `/supervisao` (SOC-44) |
| Ajuda e legal | `/ajuda`, `/ajuda/[artigo]`, `/ajuda/contato`, `/ajuda/direitos-autorais` (SOC-41), `/ajuda/decisoes/[decisionId]` (SOC-46), `/sobre` (SOC-45), `/termos`, `/privacidade`, `/termos-de-compra`, `/diretrizes`, `/politica-de-ia`, `/cookies` |
| Responsável | `/responsavel/[token]` (aceite do vínculo; flag `guardianFlowEnabled`, SOC-44) |

Todas as rotas acima exigem sessão, **exceto** Compartilhar, Denúncia (inclusive envio e acompanhamento por protocolo), Ajuda, Direitos autorais, Sobre, documentos legais e `/responsavel/[token]`. Sem sessão → `/entrar?next=<rota>` (ESP-03).

### 0.2 Tipos (revisão cruzada — 06 §3)
**Fonte de verdade dos tipos: `02-arquitetura.md` §6 e §6.1.** O rascunho deste plano foi removido; os campos que só existiam aqui e são necessários às telas foram **incorporados ao 02 §6.1**. Mapeamento:

| Nome usado aqui | Tipo canônico (02) | Observações |
|---|---|---|
| `UserMini` | `Pick<User, 'id'\|'username'\|'displayName'\|'avatar'\|'isVerified'>` | `handle` → `username` |
| `Comment` | `Comment` | `likedByMe` → `viewer.liked`; `isByNovelaCreator` → `author.isCreator`; `status` ∈ `visible\|hidden\|deleted\|pending`; `hasSpoiler`, `mentions` adicionados |
| `Conversation` | `Conversation` | `peer` = participante ≠ eu; `kind:'request'` → `state:'request'`; `isMuted` → `muted`; `canReply` adicionado |
| `Message`, `MessageAttachment` | idem 02 | anexo `episode_teaser` → `{type:'episode', episode:{…, isTeaser:true}}`; anexo de episódio carrega `ageRating` |
| `Notification` | `Notification` | `category` → `group`; `deepLink` → `href`; `quote`, `thumbShape`, `scope` adicionados; tipos novos em `NotificationType` |
| `ReportTarget`, `ReportReason`, `ReportInput` | idem 02 | alvo `channel` incluído; motivos vêm de `GET /reports/reasons?targetType=` (lista ampliada no 02); `Report.protocol` |
| `Offer` | `Offer` | `priceCents` → `price: Money`; `originalPriceCents` → `compareAt`; `badge:'RECOMENDADO'` → `recommended: true`; `episodeRange`, `episodeCount`, `alreadyOwnedCount` adicionados; `kind:'premium'` → `'subscription'` (atrás de flag) |
| `PaymentIntent`, `PaymentStatus` | `PaymentIntent` | status `approved` → `succeeded`, `declined` → `failed`, `pending` → `requires_action`; `pix.qrCodeSvg` → `pix.qrCodeBase64`; `pix.receiverName` adicionado |
| `Entitlement` | `Entitlement` | `scope` ∈ `episode\|season\|novela\|subscription`; `targetId` em vez de `episodeIds` |
| `Purchase` | `Purchase` | `amountCents` → `total: Money`; `orderNumber`, `items`, `seller`, `refund` adicionados |
| `SavedCard`, `Subscription` | idem 02 (`Subscription` atrás de flag `premium`) | |
| `Settings` | `Me` + `UserPreferences` + `PATCH /me/privacy` | não há recurso `/me/settings` |
| `Cents` | `Money { amountCents, currency: 'BRL' }` | **dinheiro sempre em centavos** |

### 0.3 Tempo real (`src/lib/realtime`)
Canal único WS autenticado `wss://…/realtime` com eventos tipados:
`message.created`, `message.status` (delivered/read), `conversation.typing`, `notification.created`, `notification.count`, `payment.updated`, `entitlement.granted`, `comment.created` (só quando o sheet do episódio está aberto, via `subscribe('episode:<id>:comments')`).
Fallback: se o WS cair, polling (mensagens 10s na conversa aberta; contador de notificações 60s; pagamento 3s). Mock: emissor em memória no MSW.

---

## 1. SOCIAL

### SOC-01 — Comentários do episódio (bottom sheet)
- Rota: `/assistir/[slug]/[episodio]/comentarios?c=<commentId>` — bottom sheet interceptado (`@sheet`) sobre o player; página cheia em acesso direto (02 §3.4).
- Modelo de referência: derivada (padrão de sheet + cards dos modelos 06/11).
- Objetivo: ler e participar da conversa do episódio sem sair do vídeo.
- Layout (de cima p/ baixo):
  1. Alça de arraste + título "Comentários · 1,2 mil" + botão X.
  2. Seletor de ordem (`Tabs (segmented)` pequeno): **Relevantes** (padrão) · **Recentes**.
  3. Comentário fixado (se houver): card com ícone de alfinete roxo "Fixado pelo criador".
  4. Lista virtualizada de `CommentItem`: avatar 36px, nome + `Badge (creator)` ("Criador", roxo) quando `isByNovelaCreator`, selo verificado, tempo relativo ("há 2 h"), texto (menções em roxo, "ver mais" após 4 linhas), ações: ♥ contador, "Responder", ⋯. Abaixo, "Ver 12 respostas" expande a thread (1 nível; respostas a respostas viram resposta ao pai com @menção).
  5. Rodapé fixo (acima do teclado): `CommentComposer` — avatar do usuário, input "Adicione um comentário…", botão emoji (abre `EmojiPicker` com 8 atalhos rápidos 😂❤️🔥😮😢👏🍋🍅 + picker completo), botão enviar (roxo, desabilitado vazio). Ao responder: chip "Respondendo a @fulano ×".
- Componentes usados: `BottomSheet` (snap 60% / 95%), `Tabs (segmented)`, `CommentItem`, `CommentThread`, `Badge (creator)`, `VerifiedBadge`, `PinnedLabel`, `CommentComposer`, `EmojiPicker`, `ActionMenu`, `Skeleton`, `EmptyState`, `Toast`.
- Estados:
  - loading: 5 skeletons de comentário.
  - vazio: ícone balão + "Seja o primeiro a comentar" + composer focado.
  - erro: "Não foi possível carregar os comentários." + "Tentar de novo".
  - sucesso: lista; comentário enviado entra no topo com status otimista (opacidade 60% + "Enviando…"); falha → "Não enviado · Tentar de novo".
  - offline: banner "Você está offline" no topo do sheet; composer desabilitado com texto "Conecte-se para comentar".
  - Comentários desativados pelo criador: corpo "O criador desativou comentários neste episódio."
- Interações e navegação:
  - Arrastar para baixo / X / Esc fecha; o player continua (ver ESP: player pausa só se o sheet passar de 60%? **Decisão:** não pausa; reduz volume 50% no snap 95%).
  - Duplo toque no comentário = curtir (animação de coração). Curtir é otimista.
  - ⋯ no próprio comentário: Editar (até 15 min) · Excluir (confirmação). No de outros: Denunciar (→ SOC-12 `tipo=comentario`) · Bloquear @usuário · Copiar texto. Criador da novela vê também: Fixar/Desafixar · Ocultar comentário (ver STU).
  - Tocar avatar/nome → perfil (ver ESP). Tocar menção → perfil.
  - Sem login: lista visível; tocar em curtir/responder/composer → `AuthGateSheet` sheet "Entre para comentar".
  - Deep link `c=` rola até o comentário e destaca 2s (fundo roxo 10%).
  - Novos comentários via WS aparecem como pílula "3 novos comentários ↑" (não empurram a lista).
- Dados (endpoints + tipos):
  - `GET /episodes/:id/comments?sort=top|recent&cursor` → `Page<Comment>` + `{ pinned: Comment | null; total: number; commentsEnabled: boolean }`
  - `GET /comments/:id/replies?cursor` → `Page<Comment>`
  - `POST /episodes/:id/comments` `{ body (1–500), parentId?, timestampSec?, hasSpoiler?, clientId }` → `Comment`
  - `PATCH /comments/:id` `{ body }` → `Comment`; `DELETE /comments/:id` → 204
  - `POST`/`DELETE /comments/:id/like` → `{ liked, likeCount }`
  - WS `comment.created` no tópico `episode:<id>:comments`.
- Critérios de aceite:
  - Abre em ≤ 300 ms com cache; lista virtualizada suporta 5.000 itens sem queda de FPS.
  - Contador 0/500 aparece a partir de 400 caracteres; envio bloqueado > 500.
  - Fixado sempre no topo, independente da ordem; badge "Criador" só para o dono da novela.
  - Comentário de usuário bloqueado não aparece (filtrado no servidor; cliente também filtra cache local após bloquear).
  - Focus trap no sheet; Esc fecha; leitor de tela anuncia "Comentários, 1.200 itens".

### SOC-02 — Mensagens (Inbox)
- Rota: `/inbox`
- Modelo de referência: derivada (lista no padrão de cards do 06; cabeçalho do 11).
- Objetivo: listar conversas com criadores e outros usuários; acessar pedidos de mensagem.
- Layout:
  1. Header app (logo, sino, busca) → barra: ← "Mensagens" + ícone "Nova conversa" (lápis/quadrado).
  2. Campo de busca "Buscar conversas".
  3. Tabs: **Principal** · **Pedidos (3)** (pedidos de quem você não segue / bloqueado por `dmPolicy`).
  4. Lista de `ConversationRow`: avatar 52px (bolinha verde se online, opcional), nome + selo verificado + rótulo "Criador", prévia da última mensagem ("Você: Vou estar aqui!" / "📎 Teaser · Ep. 09"), hora, contador roxo de não lidas, ícone sino cortado se silenciada.
- Componentes: `AppHeader`, `PageHeader`, `SearchBar`, `Tabs`, `ConversationRow`, `Badge (count)`, `SwipeActions`, `EmptyState`, `Skeleton`.
- Estados:
  - loading: 8 skeletons de linha.
  - vazio (Principal): ilustração personagem + "Nenhuma conversa ainda" + "Converse com criadores das novelas que você ama." + botão "Nova conversa".
  - vazio (Pedidos): "Sem pedidos de mensagem".
  - erro: card com "Tentar de novo".
  - sucesso: lista ordenada por `updatedAt`.
  - offline: banner; lista do cache (somente leitura).
- Interações: tocar → SOC-03. Swipe esquerda: Silenciar · Excluir conversa (confirmação, apaga só para mim). Long-press abre mesmo menu. Pull-to-refresh. Atualização em tempo real (WS `message.created` sobe a conversa ao topo). Acesso: ícone de mensagem no Perfil (ver ESP) e no Header do Studio (ver STU).
- Dados: `GET /conversations?state=active|request&q&cursor` → `Page<Conversation>`; `PATCH /conversations/:id` `{ muted }`; `DELETE /conversations/:id`; `GET /notifications/unread-count` → `{ notifications, messages }`.
- Critérios: badge de não lidas some ao abrir a conversa; busca filtra por nome/handle com debounce 250 ms; desktop ≥1024 px usa layout split (lista à esquerda, conversa à direita).

### SOC-03 — Conversa (DM)
- Rota: `/inbox/[conversationId]`
- Modelo de referência: `11-chat-criador.jpeg`
- Objetivo: troca de mensagens 1:1, incluindo anexos de teaser de episódio.
- Layout:
  1. Header da conversa (substitui o header padrão, logo centralizado acima): ‹ voltar, avatar 56px, nome + `VerifiedBadge`, subtítulo "Criador" (ou @handle), ⋯ à direita.
  2. Lista de mensagens (rola de baixo p/ cima):
     - `DateDivider` ("Hoje", "Ontem", "12 de dez.").
     - `ChatBubble` enviada: roxo cheio, alinhada à direita, cauda inferior direita, hora + `ReadReceipt` (✓ enviada, ✓✓ cinza entregue, ✓✓ roxo-claro lida).
     - Recebida: superfície `#161A2B`, à esquerda com avatar 40px só na última do grupo.
     - `ChatBubble (attachment-video)`: thumb 16:9 com botão play central, rodapé "🎬 Ep. 09 • Teaser" + duração "00:15"; hora abaixo, alinhada à direita do card.
  3. Indicador "digitando…" (3 pontos).
  4. Composer: 📎 anexar | divisor | input "Digite uma mensagem…" (auto-grow até 5 linhas) | botão enviar circular roxo.
- Componentes: `ChatHeader`, `DateDivider`, `ChatBubble`, `ReadReceipt`, `ChatBubble (attachment-video)`, `ImageAttachment`, `NovelaAttachmentCard`, `TypingIndicator`, `ChatComposer`, `AttachSheet`, `ActionMenu`, `Modal (confirm)`, `Banner`.
- Estados:
  - loading: 6 bolhas skeleton alternadas.
  - vazio: card do peer (avatar grande, nome, "Criador de *Confusão na Feira*") + "Diga oi 👋".
  - erro de carga: "Não foi possível abrir a conversa" + tentar de novo.
  - mensagem falhou: bolha com ícone ! vermelho + "Toque para reenviar".
  - offline: banner "Sem conexão — mensagens serão enviadas quando voltar" (fila local em IndexedDB).
  - bloqueado por mim: composer substituído por "Você bloqueou @x. **Desbloquear**".
  - não pode responder (`canReply=false`, política do outro): "@x só recebe mensagens de quem segue".
  - pedido de mensagem (kind=request): faixa no topo "@x quer conversar com você" + botões **Aceitar** · **Excluir** · **Bloquear**; composer oculto até aceitar.
- Interações:
  - 📎 abre `AttachSheet`: **Episódio/teaser** (busca entre novelas assistidas ou, se criador, as suas — ver STU), **Novela**, **Imagem** (galeria; ≤10 MB; JPG/PNG/WebP). Sem vídeo livre do usuário (moderação).
  - Tocar no teaser: abre mini-player em tela cheia 9:16 tocando o teaser; CTA "Assistir episódio" → player (ver ESP); se bloqueado, abre paywall (SOC-14).
  - Long-press numa bolha: Copiar · Responder (citação) · Excluir para mim · Denunciar mensagem (só recebidas).
  - ⋯ do header: **Ver perfil** · **Silenciar notificações** (toggle, opções 8 h / 1 semana / sempre) · **Bloquear** (Modal (confirm): "Bloquear Universo da Feira? Ele não poderá te enviar mensagens nem ver seus comentários.") · **Denunciar** (→ SOC-12 `tipo=usuario`, com contexto da conversa) · **Excluir conversa**.
  - Paginação ao rolar para cima (cursor); mantém posição de rolagem.
  - Enter envia no desktop; Shift+Enter quebra linha.
  - Ao abrir/visualizar, envia `read` das mensagens visíveis.
- Dados:
  - `GET /conversations/:id` → `Conversation`
  - `GET /conversations/:id/messages?cursor&limit=30` → `Page<Message>` (ordem desc)
  - `POST /conversations/:id/messages` `{ clientId, body?, attachment? }` → `Message` (idempotente por `clientId`)
  - `POST /conversations/:id/read` `{ lastMessageId }`
  - `POST /conversations/:id/accept` · `/decline` (pedido); `DELETE /messages/:id` (só para mim — adicionado ao 02 §7.17)
  - `POST /uploads {purpose:'chat_image', fileName, mimeType, sizeBytes}` → `UploadSession`
  - `POST /users/:id/block` / `DELETE /users/:id/block`
  - WS: `message.created`, `message.status`, `typing` (debounce 3 s).
- Critérios de aceite:
  - Mensagem enviada aparece em < 50 ms (otimista) e reconcilia por `clientId` sem duplicar.
  - ✓✓ muda para "lida" em tempo real quando o peer lê (a menos que o peer tenha desativado confirmação de leitura — então só ✓✓ cinza).
  - Separador de data correto no fuso do usuário.
  - Limite 2.000 caracteres; links viram clicáveis com aviso ao sair do app ("Você está saindo da TRAMA").
  - Acessível: cada bolha anuncia "Você, 14:32, lida: Vou estar aqui!".

### SOC-04 — Nova conversa
- Rota: `/inbox/novo`
- Modelo de referência: derivada.
- Objetivo: escolher um destinatário e iniciar DM.
- Layout: ← "Nova mensagem"; campo "Para:" com busca; seção "Sugestões" (criadores que você segue, conversas recentes); resultados de busca (`UserRow` com rótulo Criador/selo); usuários que não aceitam DM aparecem esmaecidos com texto "Não recebe mensagens".
- Componentes: `PageHeader`, `SearchBar`, `UserRow`, `SectionHeader`, `EmptyState`, `Skeleton`.
- Estados: loading skeletons; vazio de busca "Nenhum perfil encontrado para 'x'"; erro com tentar de novo; offline: busca desabilitada.
- Interações: selecionar → se já existe conversa, abre SOC-03 existente; senão cria e abre. Também acessível via botão "Mensagem" no perfil do criador (ver ESP).
- Dados: `GET /users/search?q&cursor&context=dm` (adicionado ao 02) → `Page<UserMini & { canMessage: boolean; reason?: 'policy' | 'blocked' }>`; `GET /conversations/suggestions`; `POST /conversations` `{ participantId | channelHandle }` → `Conversation` (retorna existente se houver).
- Critérios: debounce 250 ms; não lista usuários que me bloquearam; criação idempotente.

### SOC-05 — Notificações
- Rota: `/notificacoes`
- Modelo de referência: `06-notificacoes.jpeg`
- Objetivo: central de avisos de novelas e interações.
- Layout:
  1. Header app (sino com ponto vermelho quando há não lidas).
  2. ← "Notificações" + link roxo à direita "Marcar todas como lidas".
  3. `Tabs (segmented)` 3 abas: **Todas** · **Novelas** · **Interações** (ativa = roxo cheio).
  4. Grupos com título: **Hoje** · **Ontem** · **Esta semana** · **Anteriores**.
  5. `NotificationItem` (superfície + borda, raio 12): thumb à esquerda (16:9 para conteúdo, circular para pessoa), ícone de tipo roxo, título bold, corpo, citação entre aspas (respostas), timestamp ("Hoje, 14:32"), ponto roxo à direita se não lida.
- Mapa tipo → ícone / aba / deep link:
  | Tipo | Ícone lucide | Aba | Deep link |
  |---|---|---|---|
  | new_episode "O episódio 09 já está disponível!" | `SquarePlay` | Novelas | `/assistir/[slug]/[episodio]` (ESP-14) |
  | trailer_published "A Família Caju publicou um trailer" | `Clapperboard` | Novelas | `/assistir/[slug]/[codigoDoTrailer]` (ESP-14; trailer é episódio `isTeaser`) |
| episode_scheduled "Ep. 10 estreia amanhã às 19h" | `CalendarClock` | Novelas | `/novela/[slug]` (ESP-13) |
| novela_update "Confusão na Feira terminou" | `Clapperboard` | Novelas | `/novela/[slug]` |
  | reminder "Lembrete: seu episódio salvo…" | `Bell` | Novelas | `/assistir/[slug]/[episodio]?t=<seg>` |
  | comment_reply "X respondeu seu comentário" + citação | `MessageCircle` | Interações | `/assistir/[slug]/[episodio]/comentarios?c=<id>` (SOC-01) |
  | comment_like / mention | `Heart` / `AtSign` | Interações | `/assistir/[slug]/[episodio]/comentarios?c=<id>` |
  | new_follower "Bar do Zé Pomba começou a seguir você" (thumb circular, + botão "Seguir de volta") | `UserPlus` | Interações | `/u/[username]` ou `/c/[handle]` |
  | message | `MessageCircle` | Interações | `/inbox/[conversationId]` (SOC-03) |
| message_request | `Mail` | Interações | `/inbox?aba=pedidos` (SOC-02) |
  | purchase_confirmed "Compra confirmada! Temporada 1 de Confusão na Feira." | `CreditCard` | Todas apenas (categoria sistema) | `/compras/[purchaseId]` (SOC-22) |
| refund_updated "Seu reembolso foi aprovado" | `CreditCard` | Todas | `/compras/[purchaseId]` |
| report_update "Sua denúncia PRT-2026-000123 foi analisada" | `ShieldCheck` | Todas | `/configuracoes/denuncias/[reportId]` (SOC-43) |
| moderation_decision "Seu comentário foi removido" (com motivo) | `ShieldAlert` | Todas | `/ajuda/decisoes/[decisionId]` (SOC-46) |
| guardian_request "Pedido de compra aguardando aprovação" (flag) | `Users` | Todas | `/configuracoes/supervisao` (SOC-44) |
  | system | `Info` | Todas | `Notification.href` (sempre rota interna da tabela 02 §3; links externos abrem aviso) |
- Componentes: `AppHeader`, `PageHeader`, `Tabs (segmented)`, `SectionHeader`, `NotificationItem`, `Badge (dot)`, `Button (sm)`, `Skeleton`, `EmptyState`, `Toast`.
- Estados:
  - loading: 6 skeletons de card com "Carregando…".
  - vazio: ícone sino + "Tudo em dia por aqui" + "Siga novelas para saber quando sai episódio novo." + botão "Descobrir novelas" (ver ESP). Vazio por aba: "Nenhuma notificação de novelas/interações".
  - erro: card com tentar de novo.
  - sucesso: lista agrupada, scroll infinito.
  - offline: cache + banner; "Marcar todas" desabilitado.
- Interações: tocar card → marca lida (otimista) e navega ao deep link. Swipe esquerda → "Excluir". Long-press → "Desativar notificações deste tipo" (atalho para SOC-32). "Marcar todas como lidas" age sobre a aba atual, some o ponto do sino. Push recebido com app aberto mostra `Toast` no topo + incrementa contador. Primeira visita: banner "Ative as notificações push" → pede permissão do navegador (PWA) só após clique.
- Dados:
  - `GET /notifications?group=all|novelas|interacoes&cursor` → `Page<Notification>`
  - `POST /notifications/read` `{ ids: [id] }` (uma) · `{ all: true, group? }` (aba atual) → 204
  - `DELETE /notifications/:id`
  - `GET /notifications/unread-count`; WS `notification.created`, `unread.updated`
  - `POST /me/push-subscriptions` `PushSubscriptionJSON` (Web Push)
- Critérios: agrupamento por fuso local; ponto vermelho do sino reflete `notifications > 0` em todas as telas; card inteiro é área de toque ≥ 44 px; leitor de tela lê "Não lida. Confusão na Feira. O episódio 09 já está disponível. Hoje, 14:32".

### SOC-06 — Compartilhar (sheet)
- Rota: `/compartilhar/[tipo]/[id]` — `navigator.share` quando existe; senão sheet interceptado (`@modal`) com o `ShareSheet` (02 §3.4). Alvos: novela, episódio, trailer, perfil, comentário.
- Modelo de referência: derivada.
- Objetivo: espalhar a novela (aquisição).
- Layout: alça; card de prévia (thumb + título "Confusão na Feira · Ep. 08"); linha de destinos (círculos 56px com rótulo): **Copiar link** · **WhatsApp** · **Instagram Stories** · **TikTok** · **X** · **Telegram** · **Mensagem na TRAMA** (abre seletor de conversas) · **Mais** (Web Share API nativa); link "Denunciar" discreto no fim (só para conteúdo de terceiros).
- Componentes: `BottomSheet`, `ShareTargetButton`, `NovelaCard (compact)`, `ConversationPicker`, `Toast`.
- Estados: loading do link curto (spinner no botão "Copiar link" até ter URL; fallback para URL longa após 1 s); sucesso → toast "Link copiado"; erro: "Não foi possível gerar o link" com URL longa; offline: só "Copiar link".
- Interações: WhatsApp → `https://wa.me/?text=<texto+link>`; Instagram Stories → gera imagem 9:16 (`GET /share/card`) e usa Web Share com arquivo (mobile) ou baixa a imagem (desktop) com instrução; "Mais" usa `navigator.share`. Episódio pago: link aponta para a página da novela com preview; quem abre verá paywall normal. Compartilhar com timestamp do episódio (toggle "Começar em 1:12").
- Dados: `POST /share-links` `{ targetType, targetId, channel, startAtSec? }` → `{ url, shortUrl, ogImageUrl }`; `GET /share/card?targetType&targetId` → PNG; `POST /conversations/:id/messages` (mensagem na TRAMA).
- Critérios: link carrega com UTM `utm_source=<canal>`; ação registrada em analytics (ver STU Analytics); funciona sem login.

### SOC-07 — Denunciar episódio
- Rota: `/denunciar/episodio/[episodeId]`
- Modelo de referência: `10-denunciar.jpeg`
- Objetivo: reportar conteúdo impróprio de um episódio.
- Layout:
  1. ← "Denunciar episódio".
  2. Card do alvo: thumb com duração "3:42", título da novela, "Ep. 08 • O troco errado".
  3. Pergunta "Por que você está denunciando este conteúdo?" + `RadioGroup` com os motivos de `GET /reports/reasons?targetType=episode` (lista mínima exigida, estudo legal §7): **Exploração ou risco a criança ou adolescente** (primeiro da lista) · Violência ou conteúdo perigoso · Autolesão ou suicídio · Assédio ou discurso de ódio · Conteúdo sexual inadequado · Pessoa real sem autorização (deepfake) · Não sinalizado como produzido com IA · Classificação indicativa errada · Direitos autorais · Golpe, fraude ou spam · Outro motivo.
  4. "Descrição (opcional)" textarea, placeholder "Descreva o problema, se quiser…", contador 0/500 (obrigatória se "Outro motivo").
  5. Aviso com escudo: "Sua denúncia será analisada e não será compartilhada com o criador."
  5b. **Sem login** (denúncia pública, P0): campo opcional "E-mail para receber a resposta" + texto "Você vai receber um número de protocolo para acompanhar." Proteção antiabuso invisível (token do backend / desafio só se o backend exigir).
  6. Botão primário **Enviar denúncia** (desabilitado sem motivo) + secundário contorno **Cancelar**.
- Componentes: `PageHeader`, `ReportTargetCard`, `Radio` (grupo), `Textarea` com contador, `InfoCallout`, `Button`.
- Estados: loading do card (skeleton); motivo "criança ou adolescente" → `InfoCallout (danger)` com links para SaferNet (denuncie.org.br) e Disque 100, além do envio, que entra com prioridade; motivo "autolesão" → `InfoCallout (info)` com CVV 188; envio → botão com spinner "Enviando…"; erro → toast "Não foi possível enviar. Tente de novo." mantendo o formulário; offline → botão desabilitado + "Conecte-se para enviar"; já denunciado (409) → toast "Você já denunciou este episódio" e volta.
- Interações: "Direitos autorais" mostra link "Sou o titular dos direitos" → SOC-41 (`/ajuda/direitos-autorais?alvo=<tipo>:<id>`, notificação formal). Enviar → SOC-11 com protocolo. Cancelar/← volta sem confirmação se vazio; com texto pede confirmação "Descartar denúncia?".
- Dados: `GET /episodes/:id` (mini, ver ESP); `POST /reports` `ReportInput` → `Report` (201, com `protocol`).
- Critérios: motivo obrigatório; descrição ≤ 500; funciona sem login (e-mail opcional); toda denúncia gera `protocol` exibido ao final; identidade do denunciante nunca exibida ao criador; rate-limit tratado (429 → "Muitas denúncias em pouco tempo, tente mais tarde").

### SOC-08 — Denunciar comentário
- Rota: `/denunciar/comentario/[commentId]` (abre como sheet em tela cheia sobre o player no mobile).
- Modelo de referência: derivada de `10-denunciar.jpeg`.
- Layout: igual SOC-07, alvo = `ReportTargetCard` em modo comentário (avatar, nome, texto truncado 3 linhas). Motivos: Assédio ou bullying · Discurso de ódio · Spam ou golpe · Conteúdo sexual · Spoiler sem aviso · Outro motivo. Checkbox extra **"Bloquear @usuário também"**.
- Estados/Interações/Critérios: como SOC-07. Após envio, o comentário some imediatamente da minha visão (cliente marca `hiddenForMe`).
- Dados: `GET /comments/:id`; `POST /reports` `{ targetType: 'comment', …, alsoBlock }`.

### SOC-09 — Denunciar usuário / mensagem
- Rota: `/denunciar/usuario/[userId]`, `/denunciar/canal/[channelId]`, `/denunciar/mensagem/[messageId]`
- Modelo de referência: derivada de `10-denunciar.jpeg`.
- Layout: alvo = avatar + nome + @handle (ou bolha da mensagem). Motivos (de `GET /reports/reasons`): Segurança de crianças e adolescentes · Assédio · Se passando por outra pessoa · Spam ou golpe · Conteúdo sexual · Discurso de ódio · Outro. Checkbox "Bloquear também" marcado por padrão quando vem do chat. Nota: "As últimas mensagens da conversa podem ser anexadas para análise."
- Dados: `POST /reports` `{ targetType: 'user'|'channel'|'message', targetId, reason, description?, alsoBlock, context?: { conversationId } }`.
- Critérios: "Segurança de menores" mostra aviso com link para canal oficial de denúncia (SaferNet) além do envio.

### SOC-10 — Denunciar novela
- Rota: `/denunciar/novela/[novelaId]`
- Modelo de referência: derivada de `10-denunciar.jpeg`.
- Layout: card com capa + título + criador. Motivos de SOC-07 (já incluem "Não sinalizada como produzida com IA", "Pessoa real sem autorização (deepfake)" e "Classificação indicativa errada"). Mesma nota de sigilo.
- Dados: `POST /reports` `{ targetType: 'novela', … }`.
- Critérios: acessível pelo ⋯ da página da novela (ver ESP) e do ShareSheet.

### SOC-11 — Denúncia enviada
- Rota: `/denunciar/enviada?protocolo=<protocol>`
- Modelo de referência: derivada do padrão de sucesso de `09-pagamento-aprovado.jpeg` (com ícone escudo roxo em vez do check verde).
- Layout: ícone escudo com check; "Denúncia enviada"; "Obrigado por ajudar a manter a TRAMA segura. Vamos analisar e, se houver violação, tomaremos medidas."; **card do protocolo**: "Protocolo PRT-2026-000123" (botão copiar) + "Guarde este número para acompanhar" + prazo estimado vindo do backend; card "O que mais você pode fazer": **Bloquear @x** / **Silenciar novela** / **Ocultar este episódio** (conforme alvo); botão primário **Voltar** (retorna à origem, `router.back()` x2) ; link "Acompanhar denúncia" (logado → SOC-43; visitante → SOC-40 com o protocolo preenchido). Visitante não vê o card de ações (bloquear/silenciar exigem conta).
- Estados: só sucesso; ações do card com loading inline e toast.
- Dados: `POST /users/:id/block`, `POST /novelas/:id/mute`, `POST /episodes/:id/hide`; `GET /me/reports` (status `received|in_review|actioned|dismissed`, 02 §6).
- Critérios: não há como voltar para o formulário (replace na navegação); protocolo sempre visível e copiável; se informado e-mail, confirmação também enviada por e-mail.

### SOC-12 — Roteador de denúncia
- Rota: `/denunciar/[tipo]/[id]` (`tipo` = episodio\|novela\|comentario\|usuario\|canal\|mensagem) — modal interceptado no app, página cheia em acesso direto; componente único `ReportForm` parametrizado por `tipo` que renderiza SOC-07/08/09/10 (motivos e card do alvo vêm de `REPORT_CONFIG[tipo]`). Tipo inválido → 404.

### SOC-13 — Gerenciar conversa silenciada/bloqueada (feedbacks)
- Rota: inline (toasts/dialogs) — padroniza feedbacks: "Conversa silenciada por 8 h · Desfazer", "@x bloqueado · Desfazer" (5 s), "Conversa excluída".
- Modelo de referência: derivada. Componentes: `Toast` com ação, `Modal (confirm)`.

---

## 2. MONETIZAÇÃO

### SOC-14 — Paywall (modal)
- Rota: `/novela/[slug]/desbloquear?ep=<episodeId>` — modal interceptado (`@modal/(.)novela/[slug]/desbloquear`) quando aberto dentro do app; página cheia em acesso direto/refresh (02 §3.4). Componente `PaywallModal` controlado pelo `paywallStore` (`open({ episodeId, source })` faz `router.push` para essa rota).
- Modelo de referência: `07-novela-paywall.jpeg`
- Objetivo: converter o espectador no momento de maior interesse.
- Layout:
  1. Overlay escuro 70% + modal (raio 20, borda roxa sutil) — mobile: bottom sheet alto; desktop: centralizado 440 px.
  2. Arte da novela (key art 16:10) com selo cadeado roxo (canto sup. esq.) e botão X (sup. dir.).
  3. Headline editável pelo criador (fallback "A confusão só está começando!") + subtítulo "Desbloqueie os próximos episódios e acompanhe a história sem interrupções."
  4. `RadioCard` (radio cards):
     - **Próximo episódio • R$ 2,90** — "Desbloqueia o Episódio 04 (1 episódio)".
     - **Temporada completa • R$ 14,90** — tag rosa **RECOMENDADO** — "Desbloqueia os Episódios 04 ao 08 (5 episódios)". Pré-selecionada.
     - (só com flag `premium` — desligada no MVP, decisão pendente 06 §6) **Premium TRAMA** — preço vindo de `GET /plans` → leva a SOC-24.
  5. CTA primário com cadeado: texto dinâmico — "Desbloquear temporada" / "Desbloquear episódio".
  6. Link "Agora não".
  7. Microtexto: "Pagamento via Pix ou cartão · acesso imediato · sem renovação automática" + linha da política de reembolso vinda do backend (`refundPolicy.summary`, ex.: "Reembolso em até 7 dias se você não assistir aos episódios comprados") com link "Termos de compra".
  8. Preço final sempre: o valor exibido é o total cobrado (sem taxas extras no checkout). Economia ("economize 48%") só quando o servidor envia `compareAt`.
- Componentes: `Modal`/`BottomSheet`, `PaywallModal`, `RadioCard`, `Badge (RECOMENDADO, rosa)`, `Button`, `MoneyText`.
- Estados:
  - loading ofertas: skeleton de 2 cards; CTA desabilitado.
  - erro ofertas: "Não conseguimos carregar as opções" + tentar de novo.
  - sucesso: ver acima.
  - offline: "Conecte-se para desbloquear" e CTA desabilitado.
  - **Variante sem login:** mesmas ofertas visíveis; CTA vira **"Entrar para desbloquear"** → `/entrar?next=/novela/[slug]/desbloquear?ep=<episodeId>` com `pendingIntent = unlock:<offerId>` (02 §4.3); após login reabre o paywall com a oferta escolhida.
  - **Variante já possui parte:** ofertas recalculadas pelo servidor — temporada mostra preço proporcional e riscado ("~~R$ 14,90~~ R$ 11,90 · você já tem 1 episódio") e range só dos faltantes; se possui tudo, o modal não abre.
  - **Variante Premium ativo:** não abre (entitlement cobre).
  - **Variante compra bloqueada** (`purchaseBlocked`): `'age'` → CTA desabilitado + "Compras não estão disponíveis para a sua idade"; `'guardian_approval'` (flag `guardianFlowEnabled`) → CTA vira **"Pedir ao responsável"** → `POST /guardian/purchase-requests {offerId}` → toast "Pedido enviado. Avisaremos quando for aprovado." (aprovação em SOC-44); `'no_document'` → link para completar cadastro.
  - **Variante pagamento pendente:** se há Pix pendente para a mesma oferta, banner "Você tem um Pix aguardando pagamento · Ver QR Code" → SOC-16.
- Interações: selecionar oferta (radio, setas do teclado); CTA cria o checkout (`POST /checkouts {offerId}`) e navega para `/pagamento/[checkoutId]` (SOC-15); o `PaymentIntent` só é criado no checkout. **Nunca há desbloqueio automático** do próximo episódio (auto-desbloqueio só como opt-in pós-MVP, estudo de mercado X2). X / "Agora não" / Esc / toque fora → fecha, volta ao estado anterior (player fica no último frame do episódio livre com botão "Desbloquear" persistente; ver ESP). Evento analytics `paywall_view`, `paywall_select`, `paywall_dismiss`.
- Dados: `GET /novelas/:id/offers?episodeId=` → `{ offers: Offer[]; defaultOfferId; headline; heroUrl; pendingCheckoutId?; purchaseBlocked?: 'guardian_approval'|'age'|null }` (envelope ampliado, 02 §7.17); `GET /me/entitlements?novelaId=` → `Entitlement[]`.
- Critérios: nenhuma moeda virtual — preços sempre em reais (estudo de mercado X1); valores sempre vindos do servidor e formatados com `Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})`; recomendado pré-selecionado; foco inicial na oferta selecionada; focus trap; fechar devolve foco ao gatilho.

### SOC-15 — Pagamento (checkout)
- Rota: `/pagamento/[checkoutId]` (o `Checkout` é criado por `POST /checkouts {offerId}` ao tocar no CTA do paywall; `episodeId` de origem fica no `paymentFlow` para o retorno)
- Modelo de referência: `08-pagamento.jpeg`
- Objetivo: escolher método e confirmar o pedido.
- Layout:
  1. ← "Pagamento" + ícone cadeado roxo à direita.
  2. `NovelaCard (compact)`: capa, título da novela, "Temporada completa • 5 episódios", canal do criador com avatar play roxo ("Universo da Feira"), divisor, "Total" + valor grande.
  3. "Como deseja pagar?" + `RadioCard` radio cards: **Pix** (ícone Pix) · **Cartão de crédito** (ícone cartão; se há cartão salvo mostra "Visa •••• 4242" e "Trocar").
  4. "Cupom de desconto" (link expansível → input + "Aplicar") — opcional, atrás de feature flag.
  5. Card "Resumo do pedido": **O que você recebe** ("Episódios 04 a 08 de Confusão na Feira · acesso enquanto a novela estiver no ar") · Subtotal · Desconto (se houver, verde) · divisor · **Total** (preço final; nenhuma taxa adicional).
  5b. **Quem vende** (P0 — Decreto 7.962/2013): "Vendido por {seller.legalName} · CNPJ {seller.cnpj}" + link "Mais informações" (→ SOC-45). Quando o modelo for marketplace, mostrar também "Conteúdo de {canal}".
  6. CTA: Pix → "◆ Gerar Pix de R$ 14,90"; Cartão → "Pagar R$ 14,90" (ou "Continuar" se não houver cartão salvo).
  7. "🔒 Pagamento seguro".
  8. Rodapé legal pequeno: "Ao continuar você concorda com os Termos de compra. Conteúdo digital com acesso imediato." + política de reembolso (`refundPolicy.summary`) (links SOC-36/SOC-39).
- Componentes: `PageHeader`, `NovelaCard (compact)`, `RadioCard`, `CouponField`, `PriceSummary`, `Button`, `SecureNote`.
- Estados: loading (skeleton do card e opções); erro de oferta inválida/expirada → "Esta oferta não está mais disponível" + "Ver opções" (reabre paywall); já possui → redireciona ao episódio com toast "Você já tem acesso"; offline → CTA desabilitado; criando intent → CTA com spinner "Gerando Pix…".
- Interações: método padrão = último usado (local) ou Pix. Pix → cria intent → SOC-16. Cartão sem salvo → SOC-17; com salvo → cria intent com `savedCardId` → SOC-18. ← volta ao paywall/episódio. Seleção persiste em `sessionStorage` (refresh seguro).
- Dados: `POST /checkouts {offerId}` + `Idempotency-Key` → `Checkout` (feito pelo CTA do paywall; a rota já nasce com `checkoutId`); `GET /checkouts/:id` → `Checkout` (`offer`, `novela`, `seller`, `subtotal`, `discount`, `total`, `expiresAt`); `POST /checkouts/:id/coupon` `{ code }` → `Checkout` (atrás de flag `coupons`); `POST /checkouts/:id/payments` `{ method:'pix' }` ou `{ method:'card', savedCardId, installments }` + `Idempotency-Key` → `PaymentIntent`.
- Critérios: identificação do fornecedor (razão social + CNPJ) visível antes de pagar; `Idempotency-Key` gerado por tentativa (duplo clique não cria 2 cobranças); total exibido = `Checkout.total.amountCents`; sem login → redireciona a login.
- ⚠ Inconsistência dos modelos: 07 diz "Temporada completa = Ep. 04–08 (5 episódios)" e 08 diz "Temporada completa • 24 episódios". **Decisão:** o card mostra `episodeCount` da oferta (episódios desbloqueados), não o total da temporada.

### SOC-16 — Pix: QR Code e copia-e-cola
- Rota: `/pagamento/[checkoutId]/pix`
- Modelo de referência: derivada (estilo 08/09).
- Objetivo: pagar via Pix e detectar a confirmação automaticamente.
- Layout:
  1. ← "Pagar com Pix".
  2. Resumo compacto (thumb + título + valor "R$ 14,90") + **"Recebedor: {pix.receiverName}"** (o mesmo nome que o banco vai mostrar) + logo oficial do Pix (grafia "Pix", nunca "PIX").
  3. `CountdownTimer` "Expira em 14:59" (barra de progresso roxa; < 2 min fica rosa).
  4. QR Code **dinâmico** (gerado para este pedido, com valor e validade) 240 px em fundo branco (raio 16) — no mobile vem depois do copia-e-cola (no celular o usuário copia; no desktop escaneia).
  5. Campo somente leitura com o código copia-e-cola truncado + botão **Copiar código Pix** (primário; vira "Código copiado ✓" 2 s).
  6. Passo a passo numerado: 1. Abra o app do seu banco · 2. Escolha Pix Copia e Cola (ou escaneie) · 3. Confirme o pagamento de R$ 14,90.
  7. Status ao vivo: spinner pequeno + "Aguardando pagamento…".
  8. Link "Pagar com cartão" (cancela este intent e volta a SOC-15 com cartão) e "Cancelar".
- Componentes: `PageHeader`, `NovelaCard (compact)`, `CountdownTimer`, `QRCode`, `CopyField`, `StepList`, `StatusPulse`, `Button`, `Modal (confirm)`.
- Estados: loading (skeleton QR); pendente (padrão); aprovado → navega a SOC-19 (replace); expirado → SOC-20 `motivo=expirado`; erro de status → mantém tela, mostra "Verificando…" e tenta de novo com backoff; offline → banner "Sem conexão — o pagamento continua válido; vamos verificar quando voltar".
- Interações: polling `GET /payments/:id` a cada 3 s (pausado com aba oculta; retoma no `visibilitychange`) + WS `payment.updated` (o que chegar primeiro). Sair da tela não cancela; banner global "Pix pendente · R$ 14,90 · 12:30" aparece no app até pagar/expirar (toque volta aqui). Cancelar → Modal (confirm) → `POST /payments/:id/cancel`.
- Dados: `GET /payments/:id` → `PaymentIntent` (`pix.qrCodeBase64`, `pix.copyPaste`, `pix.expiresAt`, `pix.receiverName`); o id vem de `Checkout.currentPaymentId`; `POST /payments/:id/cancel`; WS `payment.updated`.
- Critérios: valor, recebedor e validade sempre visíveis; ao expirar oferece "Gerar novo Pix" (SOC-20); contagem regressiva baseada em `expiresAt` do servidor (corrige drift com `Date` do header `Server-Time`); copiar usa Clipboard API com fallback de seleção; nunca exibe chave/CPF do recebedor além do que o PSP entrega; estado sobrevive a refresh.

### SOC-17 — Cartão de crédito
- Rota: `/pagamento/[checkoutId]/cartao`
- Modelo de referência: derivada.
- Objetivo: coletar dados do cartão com segurança (tokenização no PSP; dados nunca tocam nosso backend).
- Layout:
  1. ← "Cartão de crédito"; resumo compacto com total.
  2. Cartões salvos (se houver) como radio cards: "Visa •••• 4242 · 08/28" + "Usar novo cartão".
  3. Formulário (campos hospedados/iframe do PSP, estilizados com tokens): **Número do cartão** (detecta bandeira e mostra logo; máscara 4-4-4-4), **Nome impresso no cartão**, **Validade (MM/AA)**, **CVV** (ícone ? com tooltip), **CPF do titular** (máscara; exigido pelo PSP antifraude).
  4. **Parcelas** (Select): só aparece se `amountCents ≥ R$ 30,00` (ex.: Premium anual) — cada opção mostra valor da parcela **e total** ("2x de R$ 99,50 · total R$ 199,00 sem juros"; com juros: total + CET); limite mínimo e opções vêm de `GET /checkouts/:id/installments` (nada fixado no front); para valores baixos fica oculto (1x).
  5. Checkbox "Salvar cartão para próximas compras" (padrão desmarcado).
  6. CTA **Pagar R$ 14,90** + "🔒 Pagamento seguro · Seus dados são criptografados".
- Componentes: `PageHeader`, `NovelaCard (compact)`, `RadioCard`, `CardField` (wrapper do iframe do PSP), `Input` (máscara), `Select`, `Checkbox`, `Button`, `SecureNote`, `InfoCallout (danger)`.
- Estados: loading do SDK do PSP (skeleton dos campos); validação inline (React Hook Form + Zod) — Luhn, validade futura, CVV 3/4 dígitos, CPF válido; mensagens: "Número de cartão inválido", "Cartão vencido", "CPF inválido"; enviando → SOC-18; 3-D Secure → abre desafio do banco em modal/iframe; erro → SOC-20; offline → CTA desabilitado.
- Interações: blur valida campo; Enter envia; bandeira não aceita → "Bandeira não aceita". Erros de recusa recuperáveis (CVV inválido) voltam a esta tela com campo destacado.
- Dados: SDK PSP `tokenize()` → `cardToken`; `GET /payments/card-token-config` (SDK do PSP); `POST /checkouts/:id/payments` `{ method:'card', cardToken | savedCardId, installments, saveCard, holderDocument }` + `Idempotency-Key` → `PaymentIntent`; `POST /payments/:id/confirm-3ds` `{ result }`; `GET /checkouts/:id/installments` → `{ n, amountCents, totalCents, interestFree, cetPercent? }[]`.
- Critérios: PCI — nenhum PAN/CVV no nosso estado, logs ou analytics; autocomplete `cc-number`/`cc-exp`/`cc-csc`/`cc-name`; teclado numérico no mobile; botão só habilita com formulário válido.

### SOC-18 — Processando pagamento
- Rota: `/pagamento/[checkoutId]/processando`
- Modelo de referência: derivada (layout do 09 com loader).
- Layout: logo TRAMA; anel animado roxo (pulse); "Processando pagamento…"; "Isso leva só alguns segundos. Não feche esta tela."; resumo mini.
- Estados: processando (padrão); > 20 s → texto "Está demorando mais que o normal…" + link "Ver status em Compras"; aprovado → SOC-19 (replace); recusado → SOC-20; offline → "Aguardando conexão…".
- Interações: polling 2 s + WS; botão voltar do navegador intercepta com dialog "O pagamento está em andamento".
- Dados: `GET /payments/:id`; WS `payment.updated`.
- Critérios: respeita `prefers-reduced-motion` (spinner vira texto pulsante opaco).

### SOC-19 — Pagamento aprovado
- Rota: `/pagamento/[checkoutId]/aprovado`
- Modelo de referência: `09-pagamento-aprovado.jpeg`
- Layout: logo TRAMA centralizado; fundo com brilho roxo nas bordas; círculo verde com check (glow); "Pagamento aprovado!"; "A temporada de **Confusão na Feira** foi desbloqueada." (ou "O Episódio 04 de…", "Bem-vindo ao Premium TRAMA!"); card: capa, título, chip contorno roxo "Temporada completa", "R$ 14,90 • Pix", chip verde "✓ Pago"; **"Pedido nº {orderNumber}"** (copiável) + "Enviamos o recibo para {e-mail mascarado}" + link "Ver recibo" (→ SOC-22); CTA **▶ Continuar assistindo**; secundário contorno **🛍 Ver minhas compras**.
- Componentes: `SuccessState`, `NovelaCard (compact)`, `Chip`, `Badge (success)`, `Button`.
- Estados: loading (se acesso direto: busca intent); se status ≠ `succeeded` → redireciona ao estado correto; sucesso (padrão). Confete leve 1 x (desligado em reduced-motion).
- Interações: Continuar assistindo → player no episódio que disparou o paywall (`ep` do fluxo) já desbloqueado (ver ESP); Ver minhas compras → SOC-21. Voltar do navegador leva ao episódio, não ao checkout (histórico com `replace`).
- Dados: `GET /payments/:id` (inclui `entitlement`); invalida `qk.entitlements(novelaId)`, `qk.novela(slug)`, `qk.episodes(…)`, `qk.playback(…)`, `qk.purchases()`, `qk.continue()` (02 §9.4).
- Critérios: cadeados da lista de episódios somem sem reload; notificação `purchase_confirmed` aparece em SOC-05; leitor de tela anuncia (aria-live) "Pagamento aprovado"; número do pedido sempre visível.

### SOC-20 — Pagamento recusado / expirado / cancelado
- Rota: `/pagamento/[checkoutId]/falhou?motivo=recusado|expirado|cancelado`
- Modelo de referência: derivada do 09 (ícone círculo rosa com X para recusado; relógio âmbar para expirado).
- Layout: ícone; título ("Pagamento não aprovado" / "O Pix expirou"); motivo amigável por `failureCode`:
  | code | Mensagem | Ação primária |
  |---|---|---|
  | insufficient_funds | "Saldo ou limite insuficiente." | Tentar outro cartão |
  | card_declined / fraud_suspected | "O banco recusou a transação. Fale com seu banco ou use outro método." | Pagar com Pix |
  | expired_card | "Este cartão está vencido." | Usar outro cartão |
  | invalid_cvc | "Código de segurança incorreto." | Corrigir dados |
  | pix_expired | "O tempo para pagar terminou. Nenhum valor foi cobrado." | Gerar novo Pix |
  | generic | "Algo deu errado. Nenhum valor foi cobrado." | Tentar de novo |
  Card de resumo; secundário "Escolher outro método" (→ SOC-15); link "Precisa de ajuda?" (SOC-35).
- Estados: só os listados; "Gerar novo Pix" cria novo intent (nova `idempotencyKey`).
- Dados: `GET /payments/:id`; nova tentativa = `POST /checkouts/:id/payments` (nova `Idempotency-Key`).
- Critérios: nunca culpa o usuário; nunca exibe código técnico cru (só no "Detalhes" colapsável para suporte, com ID do pagamento copiável).

### SOC-21 — Compras (histórico)
- Rota: `/compras`
- Modelo de referência: derivada (lista no padrão do 13 + chips do 09).
- Layout: ← "Compras"; card "Premium TRAMA" no topo se assinante (flag `premium`) (status + "Gerenciar"); filtro chips **Todas · Episódios · Temporadas** (+ **Premium** só com flag); lista agrupada por mês ("Dezembro de 2026"): `PurchaseRow` — capa 56 px, título, descrição ("Temporada completa"), data, valor, `Badge` (Pago verde / Pendente âmbar / Reembolsado cinza / Falhou rosa), chevron.
- Componentes: `PageHeader`, `FilterChips`, `SectionHeader`, `PurchaseRow` (= `SettingsRow` com capa; novo no 01), `Badge`, `EmptyState`, `Skeleton`.
- Estados: loading skeletons; vazio: ilustração + "Você ainda não comprou nada" + "Descobrir novelas"; erro com tentar de novo; offline cache.
- Interações: tocar → SOC-22. Pendente (Pix) → SOC-16 do intent. Scroll infinito.
- Dados: `GET /me/purchases?kind=all|episode|season|subscription&status=&cursor` → `Page<Purchase>`; `GET /me/subscription` → `Subscription` (só com flag `premium`).
- Critérios: valores e datas em pt-BR; total da lista não é exibido (evita ruído).

### SOC-22 — Detalhe da compra / recibo
- Rota: `/compras/[purchaseId]`
- Modelo de referência: derivada (card do 09).
- Layout: card de produto (capa, título, chip de tipo, status); seção "Detalhes": Itens desbloqueados ("Episódios 04 ao 08"), Data e hora, Método ("Pix" / "Mastercard •••• 1234 · 1x"), ID do pedido (copiável), Valor; botões **Assistir** (→ novela, ver ESP), **Baixar recibo (PDF)**, **Enviar recibo por e-mail**; botão **Pedir reembolso** (visível quando `refund.eligible=true`, com o prazo restante "até 19/12") → SOC-39; quando inelegível, texto com o motivo vindo do backend (`refund.reason`) + link "Problema com esta compra?" → `/ajuda/contato?compra=<id>`.
- Estados: loading; erro 404 "Compra não encontrada"; reembolsado → faixa cinza "Reembolsado em 12/12/2026 — acesso removido".
- Dados: `GET /me/purchases/:id` → `Purchase` (com `orderNumber`, `items`, `seller`, `refund`); `GET /me/purchases/:id/receipt` → PDF; `POST /me/purchases/:id/receipt/email`; reembolso → SOC-39.
- Critérios: recibo contém razão social, CNPJ e endereço do fornecedor, nº do pedido, descrição, valor, data, método mascarado.

### SOC-23 — Métodos de pagamento
- Rota: `/configuracoes/metodos-pagamento`
- Modelo de referência: derivada.
- Layout: ← "Métodos de pagamento"; lista `SavedCardRow` (logo bandeira, "•••• 4242", "Expira 08/28", chip "Padrão"; vencido → chip rosa "Vencido"); ⋯ por cartão: Definir como padrão · Remover; botão contorno **+ Adicionar cartão** (form SOC-17 em modo "salvar", sem cobrança — verificação de R$ 0); nota "Pix não precisa de cadastro".
- Estados: loading; vazio "Nenhum cartão salvo" + adicionar; erro; remover → Modal (confirm) "Remover Visa •••• 4242?".
- Dados: `GET /me/cards` → `SavedCard[]`; `POST /me/cards` `{ cardToken, setDefault }` → `SavedCard` (adicionado ao 02); `POST /me/cards/:id/default`; `DELETE /me/cards/:id`.
- Critérios: não permite remover cartão em uso por assinatura ativa sem antes escolher outro (mensagem explicativa).

### SOC-24 — Premium TRAMA (planos)
- Rota: `/premium` (entrada: notificação "Pacote Premium TRAMA", paywall opção Premium, Perfil e Configurações → Compras).
- Modelo de referência: derivada (proposta; estilo hero do 07 + radio cards do 07/08).
- Objetivo: assinatura que desbloqueia todas as novelas pagas.
- **Status: atrás da flag `premium`, desligada no MVP.** Existência do plano, preços, período de teste e benefícios são **decisão de negócio pendente (06 §6 PD2)**; os valores abaixo são ilustrativos e todos vêm de `GET /plans`.
- Layout:
  1. Hero gradiente roxo com mosaico de capas (personagens) + selo "PREMIUM".
  2. Título "Todas as novelas. Sem cadeado." + subtítulo.
  3. Benefícios (lista com check roxo): Todos os episódios pagos liberados · Episódios novos no dia da estreia · Sem anúncios entre episódios · Download para assistir offline (PWA, se aplicável) · Selo Premium no perfil e comentários.
  4. `RadioCard` radio cards: **Mensal {price}/mês** · **Anual {price}/ano** (tag **RECOMENDADO** e economia só se o servidor enviar `recommended`/`compareAt`). Opcional: "7 dias grátis" se campanha ativa.
  5. CTA **Assinar Premium** → SOC-15 com oferta `premium` (cartão obrigatório para recorrência; Pix só para anual avulso — **decisão a confirmar com backend**: Pix Automático).
  6. Texto legal antes do CTA: valor, periodicidade, data da primeira cobrança, renovação automática e "cancele quando quiser, em 2 toques, em Compras" (cancelamento tão fácil quanto assinar — estudo legal §6).
  7. FAQ colapsável (3 perguntas).
- Variante assinante: mostra "Você é Premium" + plano, próxima cobrança, método, botões **Trocar plano** · **Cancelar assinatura** (Modal (confirm) com o que perde e data final de acesso).
- Componentes: `PremiumHero`, `BenefitList`, `RadioCard`, `Badge`, `Button`, `Accordion`, `Modal (confirm)`.
- Estados: loading; erro; offline.
- Dados: `GET /plans` → `{ id, interval, price: Money, trialDays, recommended }[]`; `GET /me/subscription`; `POST /subscriptions` `{ planId, savedCardId | cardToken }` → `PaymentIntent`; `POST /subscriptions/cancel` → `Subscription`; `PATCH /subscriptions` `{ planId }`.
- Critérios: após assinar, todos os cadeados somem (invalidação de entitlements); cancelamento mantém acesso até `endsAt` e exibe isso.

---

## 3. CONFIGURAÇÕES

### SOC-25 — Configurações (índice)
- Rota: `/configuracoes`
- Modelo de referência: `13-configuracoes.jpeg`
- Layout: header app (logo centralizado); ← "Configurações"; seções com rótulo caixa-alta cinza e `SettingsGroup` (card com linhas separadas por divisor, ícone roxo outline à esquerda, chevron à direita):
  - **CONTA**: Editar perfil (`User`) · E-mail e senha (`Lock`) · Sessões e dispositivos (`MonitorSmartphone`, `/configuracoes/sessoes`) · Idioma (`Globe`, valor atual à direita "Português")
  - **PRIVACIDADE**: Conta privada (`ShieldCheck`, valor "Desativada") · Quem pode enviar mensagens (`MessageCircle`, valor "Todos") · Bloqueados (`Ban`, contador) · **Privacidade e dados** (`Database`, SOC-42) · **Supervisão familiar** (`Users`, SOC-44 — só se houver vínculo ou flag ligada)
  - **PREFERÊNCIAS**: Notificações (`Bell`) · Reprodução automática (`SquarePlay`) · Legendas e acessibilidade (`Captions`)
  - **PAGAMENTOS**: Compras (`ShoppingCart`) · Métodos de pagamento (`CreditCard`) · (+ Premium TRAMA, `Crown`, se feature ativa)
  - **SUPORTE**: Central de ajuda (`CircleHelp`) · Minhas denúncias (`Flag`, SOC-43) · Termos e privacidade (`FileText`) · Sobre a TRAMA (`Info`, SOC-45)
  - Botão contorno com texto/ícone rosa **Sair da conta** (`LogOut`).
  - Rodapé: "Excluir conta" (link rosa discreto) + "Versão 1.0.0".
- Componentes: `AppHeader`, `PageHeader`, `SettingsGroup`, `SettingsGroup`, `SettingsRow` (variants: link, value, toggle, danger), `Button (danger-outline)`.
- Estados: loading → valores à direita em skeleton (linhas já navegáveis); erro → linhas sem valor + toast; offline → itens que exigem rede ficam navegáveis mas mostram banner nas subpáginas.
- Interações: bottom nav com Perfil ativo; desktop: layout split (menu à esquerda, subpágina à direita).
- Dados: `GET /me` → `Me` (inclui `preferences`, `isPrivate`, `preferences.dmPolicy`, `locale`); contagem de bloqueados = `GET /me/blocks?limit=1` (`total`).
- Critérios: ícone de "Bloqueados" no modelo é bússola — **decisão: usar `Ban`** (01 §7) (bússola é Descobrir). Linhas com ≥ 52 px de altura.

### SOC-26 — Editar perfil
- Rota: `/perfil/editar` (também via Configurações › Editar perfil)
- Modelo de referência: derivada (inputs no padrão do briefing).
- Layout: avatar 96 px com botão "Alterar foto" (sheet: Tirar foto · Escolher da galeria · Remover; recorte circular); banner/capa opcional; campos: **Nome** (≤ 40), **Nome de usuário** (@, validação de disponibilidade ao vivo, troca a cada 30 dias), **Bio** (textarea ≤ 160, contador), **Link** (URL), **Gêneros favoritos** (chips multi, usados na recomendação); botão **Salvar** fixo (habilita só se alterado).
- Componentes: `CoverPicker (avatar)`, `ImageCropper`, `Input`, `Textarea`, `FilterChips`, `Button`, `InlineValidation`.
- Estados: loading form; salvando; erro por campo (`@ já em uso`); sucesso toast "Perfil atualizado"; sair com alterações → "Descartar alterações?".
- Dados: `GET /me`; `PATCH /me` `{ displayName, username, bio, link, avatarAssetId }`; `PUT /me/genres {genreIds}`; `GET /auth/username-available?u=` → `{ available, suggestions[] }`; avatar: `POST /uploads {purpose:'user_avatar'}` → `UploadSession`.
- Critérios: imagem ≤ 5 MB, convertida a WebP 512 px no cliente; perfil de criador é editado no Studio (link "Editar canal no Studio", ver STU).

### SOC-27 — E-mail e senha
- Rota: `/configuracoes/conta` (e-mail, senha, contas conectadas) · `/configuracoes/sessoes` (bloco "Sessões ativas" em rota própria, conforme 02 §3.2)
- Modelo de referência: derivada (estilo `03-esqueceu-senha.jpeg`).
- Layout: seção E-mail (valor atual + chip "Verificado"/"Não verificado · Reenviar"); **Alterar e-mail** → form (novo e-mail + senha atual) → código de 6 dígitos enviado ao novo e-mail; seção Senha → **Alterar senha** (senha atual, nova, confirmar; medidor de força); seção "Contas conectadas" (Google/Apple: conectar/desconectar); "Sessões ativas" (lista de dispositivos com "Sair" e "Sair de todos os outros").
- Componentes: `SettingsGroup`, `Input (password com olho)`, `PasswordStrength`, `OtpInput`, `Button`, `DeviceRow`.
- Estados: erro "Senha atual incorreta"; sucesso toasts; conta só social (sem senha) → "Criar senha".
- Dados: `PATCH /me/email` `{ newEmail, password }`; `POST /auth/email/verify` `{ token | code }`; `PATCH /me/password` `{ currentPassword, newPassword }`; `GET /auth/sessions`; `DELETE /auth/sessions/:id`; `DELETE /auth/sessions?others=true`; `POST`/`DELETE /me/identities/:provider` (os dois últimos adicionados ao 02 §7.17).
- Critérios: senha ≥ 8 com letra e número; após trocar senha, demais sessões encerradas (aviso).

### SOC-28 — Idioma
- Rota: `/configuracoes/idioma`
- Modelo de referência: derivada.
- Layout: `RadioGroup` em card: Português (Brasil) · English · Español; nota "Legendas podem ser ajustadas em Legendas e acessibilidade."
- Dados: `PATCH /me` `{ locale }`. Troca aplica imediatamente (next-intl, cookie `NEXT_LOCALE`).
- Critérios: MVP só pt-BR completo; outros idiomas atrás de flag.

### SOC-29 — Conta privada
- Rota: `/configuracoes/privacidade`
- Modelo de referência: derivada.
- Layout: `ToggleRow` "Conta privada" + explicação ("Só seguidores aprovados veem sua lista, curtidas e atividade. Comentários em episódios continuam públicos."); toggles: "Mostrar o que estou assistindo" · "Confirmação de leitura nas mensagens" · "Mostrar status online"; "Pedidos para seguir (2)" → lista com Aceitar/Recusar (aparece se privada).
- Dados: `PATCH /me/privacy` `{ isPrivate, showWatching, readReceipts, showOnline }`; `GET /me/follow-requests`; `POST /me/follow-requests/:id/accept|decline`.
- Critérios: ativar mostra Modal (confirm); desativar aprova pendentes automaticamente (aviso). Criadores: conta privada indisponível (linha desabilitada com motivo).

### SOC-30 — Quem pode enviar mensagens
- Rota: `/configuracoes/mensagens`
- Modelo de referência: derivada.
- Layout: `RadioGroup`: **Todos** · **Pessoas que eu sigo** · **Ninguém**; toggle "Receber pedidos de mensagem de outras pessoas" (quando não é "Todos"); toggle "Filtrar mensagens ofensivas" (padrão on).
- Dados: `PATCH /me/privacy` `{ dmPolicy, allowMessageRequests, filterOffensive }`.
- Critérios: valor refletido no índice (SOC-25) e em `canMessage` para outros.

### SOC-31 — Bloqueados
- Rota: `/configuracoes/bloqueados`
- Modelo de referência: derivada.
- Layout: busca; lista `UserRow` com botão contorno **Desbloquear**; abas **Contas** · **Novelas silenciadas**.
- Estados: vazio "Você não bloqueou ninguém"; desbloquear otimista com toast "Desfazer".
- Dados: `GET /me/blocks?cursor` → `Page<User & { blockedAt }>`; `DELETE /users/:id/block`; `GET /me/muted-novelas`; `DELETE /novelas/:id/mute`.

### SOC-32 — Notificações (preferências)
- Rota: `/configuracoes/notificacoes`
- Modelo de referência: derivada.
- Layout: toggle mestre "Pausar todas" (com duração); status da permissão do navegador (se negada: card "Notificações bloqueadas no navegador — veja como ativar"); tabela por tipo com colunas **Push** · **E-mail** (`ToggleRow` com dois switches): Novos episódios das novelas que sigo · Trailers e lançamentos · Lembretes de episódios salvos · Respostas aos meus comentários · Curtidas e menções · Novos seguidores · Mensagens · Compras e pagamentos (e-mail sempre on, desabilitado) · Novidades da TRAMA; "Horário silencioso" (de/até).
- Dados: `PATCH /me/preferences` `{ notifications, quietHours, pausedUntil }` (debounce 500 ms, otimista); `POST /me/push-subscriptions` · `DELETE /me/push-subscriptions/:id`.
- Critérios: e-mail transacional não pode ser desligado; mudanças salvam automaticamente com indicador "Salvo".

### SOC-33 — Reprodução automática
- Rota: `/configuracoes/reproducao`
- Modelo de referência: derivada.
- Layout: toggles: "Tocar próximo episódio automaticamente" · "Prévias no feed (Início/Descobrir)" · "Começar com som"; "Economia de dados": Desligado / Só no Wi-Fi / Sempre (qualidade máx. 480p); "Qualidade padrão": Automática / Alta / Economia.
- Dados: `PATCH /me/preferences` `{ autoplayNext, autoplayPreviews, autoplayWithSound, dataSaver, videoQuality }`; espelhado em localStorage para efeito imediato no player (ver ESP).
- Critérios: autoplay para no episódio pago (abre paywall, não cobra).

### SOC-34 — Legendas e acessibilidade
- Rota: `/configuracoes/acessibilidade`
- Modelo de referência: derivada.
- Layout: toggle "Legendas sempre ativadas"; Idioma das legendas (select); Tamanho P/M/G (segmented) e "Fundo da legenda" (toggle) com **prévia ao vivo** sobre um frame do episódio; "Reduzir movimento" (segue sistema por padrão); "Alto contraste"; "Audiodescrição quando disponível".
- Dados: `PATCH /me/preferences` `{ captions, reduceMotion, highContrast, audioDescription }`.
- Critérios: preferências aplicadas como CSS vars no `<html>`; prévia reflete mudança em < 100 ms.

### SOC-35 — Central de ajuda
- Rota: `/ajuda` (pública), `/ajuda/[artigo]`, `/ajuda/contato`
- Modelo de referência: derivada.
- Layout: busca "Como podemos ajudar?"; categorias (Pagamentos e reembolsos · Conta e login · Assistir · Para criadores · Segurança e denúncias · Direitos autorais); artigos populares; "Minhas denúncias" (SOC-43) e "Meus chamados" (logado); "Acompanhar denúncia por protocolo" (SOC-40, visitante); botão **Falar com o suporte** → `/ajuda/contato` (form: assunto, descrição, anexo, compra relacionada; **visitante pode enviar** com e-mail). Sucesso mostra **número de protocolo** + prazo de resposta. Opção "Falar com uma pessoa" (atendimento humano: canal e horário vindos de `GET /help/contact-options`). Bloco "Encarregado de dados (DPO)" com nome/e-mail vindos do backend (→ SOC-42).
- Dados: `GET /help/articles?q&category`; `GET /help/articles/:slug`; `POST /help/contact` → `{ ticketId, protocol }`; `GET /me/support/tickets`; `GET /me/reports`.
- Critérios: todo contato gera protocolo exibido na tela e por e-mail (SAC — Decreto 11.034/2022); sempre existe caminho para atendimento humano; artigos SSG/ISR; funciona offline para artigos já vistos (cache PWA).

### SOC-36 — Termos e privacidade
- Rota: `/termos`, `/privacidade`, `/termos-de-compra`, `/termos-do-criador`, `/diretrizes`, `/politica-de-ia`, `/cookies` (páginas públicas RSC/SSG; índice na linha "Termos e privacidade" de SOC-25 — 02 §3.1)
- Modelo de referência: derivada.
- Layout: lista de documentos; documento com índice âncora, data "Atualizado em"; atalhos LGPD: **Privacidade e dados** (SOC-42: baixar meus dados, consentimentos, DPO) e **Gerenciar cookies** (reabre ESP-22); rodapé com razão social e CNPJ (SOC-45).
- Critérios: páginas públicas, estáticas, legíveis (máx. 70 caracteres/linha).

### SOC-37 — Sair da conta (confirmação)
- Rota: dialog sobre SOC-25.
- Modelo de referência: derivada (botão do 13).
- Layout: `Modal (confirm)` "Sair da conta?" — "Você precisará entrar de novo para assistir e comentar." Botões **Sair** (rosa) · **Cancelar**. Se há Pix pendente: aviso extra "Você tem um pagamento Pix pendente; ele continuará válido."
- Dados: `POST /auth/logout`; limpa TanStack Query cache, Zustand, fila offline de mensagens, Web Push subscription do dispositivo; redireciona para `/entrar` (ver ESP).

### SOC-38 — Excluir conta
- Rota: `/configuracoes/excluir-conta`
- Modelo de referência: derivada.
- Layout: passo 1 — o que será perdido (compras e acesso a episódios, Premium sem reembolso proporcional, mensagens, comentários anonimizados como "Usuário removido"; canal do Studio e ganhos pendentes — se criador, bloqueia até sacar/transferir, ver STU); motivo (radio opcional); passo 2 — digitar a senha (ou reautenticar via provedor) + digitar "EXCLUIR"; botão **Excluir minha conta** (rosa cheio). Informar prazo de 30 dias para desistir (login reativa).
- Estados: assinatura ativa → precisa cancelar primeiro (link SOC-24); erro de senha; sucesso → tela "Conta agendada para exclusão" + logout.
- Dados: `GET /me/deletion-eligibility` → `{ eligible, blockers: ('active_subscription'|'creator_balance'|'pending_payment')[] }` (adicionado ao 02); `DELETE /me` `{ password, confirmation: 'EXCLUIR', reason? }` → 202 `{ scheduledFor }`.
- Critérios: LGPD — exclusão concluída em 30 dias; passo 1 oferece "Baixar meus dados antes" (→ SOC-42); prazo de retenção legal de registros de compra informado.

---

## 3b. LEGAL, PRIVACIDADE E PROTEÇÃO *(telas novas — revisão cruzada, 06 §4)*

### SOC-39 — Pedir reembolso
- Rota: `/compras/[purchaseId]/reembolso`
- Modelo de referência: derivada (formulário no padrão de SOC-07).
- Objetivo: reembolso self-service dentro do prazo, sem precisar falar com o suporte (CDC art. 49; estudo legal §6).
- Layout (de cima p/ baixo): ← "Pedir reembolso" · `NovelaCard (compact)` da compra (título, itens, valor, data) · `InfoCallout (info)` com a regra vinda do backend ("Você pode pedir reembolso até {deadline} porque ainda não assistiu aos episódios comprados.") · "Por que você quer o reembolso?" `Radio` (Comprei por engano · Não era o que eu esperava · Problema técnico · Outro) · `Textarea` opcional ≤ 500 · resumo "Valor a devolver: R$ 14,90 · via {método}" + prazo do estorno ("Pix: até 1 dia útil" / "Cartão: na próxima fatura ou na seguinte", textos do backend) · aviso "O acesso aos episódios será removido." · botão primário **Confirmar reembolso** · secundário **Cancelar**.
- Componentes usados: `PageHeader`, `NovelaCard (compact)`, `InfoCallout`, `Radio`, `Textarea`, `PriceSummary`, `Button`, `Modal (confirm)`.
- Estados: loading (skeleton); inelegível (prazo vencido, episódio assistido, já reembolsado) → `EmptyState (compact)` com `refund.reason` + "Falar com o suporte" (`/ajuda/contato?compra=`); erro → toast com "Tentar de novo"; offline → botão desabilitado; sucesso → tela com `ProtocolCard` "Reembolso solicitado · protocolo RMB-…" + status "Em processamento" e volta para SOC-22 (faixa "Reembolso em processamento").
- Interações e navegação: confirmar abre `Modal (confirm)` nomeado ("Reembolsar R$ 14,90 e remover o acesso à Temporada 1?"); após sucesso invalida `qk.entitlements`, `qk.purchases`; notificação `refund_updated` quando concluir.
- Dados (endpoints + tipos): `GET /me/purchases/:id` (`refund: {eligible, deadline, reason?, status?}`); `POST /me/purchases/:id/refund {reason, details?}` + `Idempotency-Key` → `{ refundId, protocol, status:'requested'|'processing', estimatedAt }` (adicionado ao 02 §7.17).
- Critérios de aceite: botão só aparece quando `eligible=true`; regra e prazo sempre vêm do backend; confirmação nomeada com valor; protocolo exibido; nenhuma etapa de retenção obrigatória.

### SOC-40 — Acompanhar denúncia por protocolo (sem login)
- Rota: `/denuncias/acompanhar?protocolo=`
- Modelo de referência: derivada.
- Objetivo: permitir que qualquer pessoa (inclusive sem conta) acompanhe uma denúncia pelo protocolo.
- Layout (de cima p/ baixo): ← "Acompanhar denúncia" · campo **Protocolo** (pré-preenchido pela query) · campo **E-mail usado na denúncia** (obrigatório para visitante; logado não precisa) · botão **Consultar** · resultado: `ProtocolCard` + linha do tempo (Recebida → Em análise → Concluída) + resultado em linguagem simples ("Removemos o conteúdo" / "Não encontramos violação às Diretrizes") + data.
- Componentes usados: `PageHeader`, `Input`, `Button`, `ProtocolCard`, `StatusTimeline` (01), `EmptyState (compact)`.
- Estados: loading → spinner no botão; não encontrado → "Não encontramos uma denúncia com esses dados" (sem dizer qual campo errou); 429 → "Muitas consultas. Tente em alguns minutos."; offline → desabilitado; sucesso → resultado.
- Interações e navegação: logado com denúncia própria → redireciona para SOC-43 detalhe.
- Dados (endpoints + tipos): `GET /reports/lookup?protocol=&email=` → `{ protocol, status, createdAt, updatedAt, outcome? }` (adicionado ao 02 §7.17).
- Critérios de aceite: não expõe o alvo nem o conteúdo denunciado a quem consulta; rate-limit tratado; acessível por teclado.

### SOC-41 — Direitos autorais: notificação de infração
- Rota: `/ajuda/direitos-autorais?alvo=<tipo>:<id>` (pública)
- Modelo de referência: derivada (formulário longo com `Stepper`).
- Objetivo: canal formal para titulares notificarem uso indevido de obra (Lei 9.610/98; Marco Civil art. 19/21; estudo legal §7).
- Layout (de cima p/ baixo): ← "Direitos autorais" · texto curto do processo ("Analisamos em até {prazo}. O criador será avisado e poderá apresentar uma contranotificação.") · `Stepper` 3 passos:
  1. **Conteúdo**: link(s) do episódio/novela na TRAMA (pré-preenchido por `alvo`; aceita vários) + minutagem opcional.
  2. **Sua obra**: descrição da obra original, link/arquivo comprobatório, "Você é: Titular · Representante legal" (+ procuração se representante).
  3. **Seus dados e declaração**: nome/razão social, CPF/CNPJ (mascarado), e-mail, telefone · `ConsentCheckbox` obrigatórios: "Declaro, sob as penas da lei, que as informações são verdadeiras e que sou o titular ou estou autorizado." e "Entendo que meus dados de contato poderão ser enviados ao criador para fins de contranotificação." · botão **Enviar notificação**.
- Componentes usados: `PageHeader`, `Stepper`, `Input`, `Textarea`, `UploadDropzone`, `ConsentCheckbox`, `Button`, `ProtocolCard`.
- Estados: loading por passo; validação inline; erro → toast mantendo os dados (rascunho em `sessionStorage`); offline → envio desabilitado; sucesso → `ProtocolCard` "Notificação DAU-… recebida" + próximos passos.
- Interações e navegação: links de conteúdo validados (`GET /reports/resolve-target?url=`); quando o alvo é removido, o titular recebe e-mail; contranotificação do criador acontece no Studio (STU-30).
- Dados (endpoints + tipos): `POST /copyright/notices {targets[], work, claimant, declarations}` → `{ id, protocol, status }`; `POST /uploads {purpose:'copyright_evidence'}` (adicionados ao 02 §7.17).
- Critérios de aceite: funciona sem login; declarações obrigatórias desmarcadas por padrão; protocolo exibido; dados sensíveis (CPF/CNPJ) mascarados após digitação.

### SOC-42 — Privacidade e dados (LGPD)
- Rota: `/configuracoes/privacidade-dados`
- Modelo de referência: `13-configuracoes.jpeg` (padrão `SettingsGroup`).
- Objetivo: reunir em um lugar os direitos do titular (LGPD art. 18) e os consentimentos.
- Layout (de cima p/ baixo): ← "Privacidade e dados" · **CONSENTIMENTOS** (`ToggleRow`s com finalidade em 1 linha e data do aceite): E-mails de novidades · Recomendações personalizadas · Cookies de medição · Cookies de personalização (`#cookies` — mesmo painel do ESP-22) — para contas < 18 os opcionais aparecem desligados e bloqueados com a explicação "Desativado para contas de menores de 18 anos" · **SEUS DADOS**: **Baixar meus dados** (`SettingsRow` → `Modal (confirm)` "Vamos preparar um arquivo e avisar por e-mail em até 15 dias"; estado "Em preparo" / "Pronto — baixar até {data}") · Corrigir dados (→ `/perfil/editar` e `/configuracoes/conta`) · Excluir conta (→ SOC-38) · **ENCARREGADO (DPO)**: nome, e-mail e link "Falar com o encarregado" (`/ajuda/contato?assunto=privacidade`) · links Política de privacidade e Política de cookies.
- Componentes usados: `PageHeader`, `SettingsGroup`, `SettingsRow`, `ToggleRow`, `Modal (confirm)`, `Badge`, `InfoCallout`.
- Estados: loading → valores em skeleton; erro ao salvar toggle → rollback + toast; offline → toggles desabilitados; exportação em andamento → linha com `Badge` "Em preparo"; pronto → botão "Baixar" (link assinado, expira).
- Interações e navegação: toggles otimistas com debounce 500 ms; revogar consentimento é tão simples quanto conceder (1 toque); reautenticação antes de baixar o arquivo.
- Dados (endpoints + tipos): `GET /me/consents` → `{ marketingEmail, personalization, cookies: {analytics, personalization, marketing}, updatedAt }`; `PATCH /me/consents`; `POST /me/data-export` → `{ id, status:'queued' }`; `GET /me/data-export` → `{ status:'queued'|'ready'|'expired', downloadUrl?, expiresAt? }`; `GET /legal/dpo` → `{ name, email }` (adicionados ao 02 §7.17).
- Critérios de aceite: todos os direitos acessíveis em ≤ 2 toques a partir de Configurações; data de cada consentimento visível; arquivo de exportação só baixável após reautenticação.

### SOC-43 — Minhas denúncias
- Rota: `/configuracoes/denuncias` e `/configuracoes/denuncias/[reportId]`
- Modelo de referência: derivada (lista no padrão de SOC-21).
- Objetivo: transparência sobre denúncias feitas pelo usuário (estudo legal §7: acompanhamento).
- Layout (de cima p/ baixo): ← "Minhas denúncias" · lista agrupada por mês: `SettingsRow` com ícone do tipo de alvo, "Episódio · Violência", protocolo, data, `Badge` de status (Recebida · Em análise · Ação tomada · Sem violação) · detalhe: `ProtocolCard` + `StatusTimeline` + motivo escolhido + resultado em linguagem simples + "Discorda do resultado?" → `/ajuda/contato?denuncia=<id>`.
- Componentes usados: `PageHeader`, `SettingsRow`, `Badge`, `ProtocolCard`, `StatusTimeline`, `EmptyState`.
- Estados: loading skeleton; vazio → "Você não fez nenhuma denúncia" (sem CTA); erro → `ErrorState`; offline → cache.
- Interações e navegação: notificação `report_update` abre o detalhe.
- Dados (endpoints + tipos): `GET /me/reports?cursor` → `Page<Report>`; `GET /me/reports/:id` → `Report & { timeline, outcome? }`.
- Critérios de aceite: não mostra dados do autor do conteúdo denunciado além do alvo; status em linguagem simples.

### SOC-44 — Supervisão familiar *(atrás da flag `guardianFlowEnabled`)*
- Rota: `/configuracoes/supervisao` (menor e responsável) · `/responsavel/[token]` (aceite do convite pelo responsável, pública com login/cadastro do responsável).
- Modelo de referência: derivada.
- Objetivo: vínculo e ferramentas de supervisão exigidos pelo ECA Digital para contas de menores, sem decidir a política no front (decisão pendente 06 §6 PD1).
- Layout (de cima p/ baixo):
  - **Aceite (`/responsavel/[token]`)**: "{Nome} quer usar a TRAMA" · o que o responsável poderá fazer (lista) · idade declarada do menor · `ConsentCheckbox` obrigatório "Sou o responsável legal e autorizo a conta" · botões **Autorizar** / **Recusar** · exige o responsável entrar ou criar conta adulta (ESP-03/04 com `next`).
  - **Painel do responsável** (`/configuracoes/supervisao`, conta adulta vinculada): card por menor vinculado → **Pedidos de compra** (lista com título, oferta, valor; **Aprovar** / **Recusar**) · **Tempo de uso** (minutos por dia nos últimos 7 dias, somente leitura) · **Limite diário** (select: sem limite, 30 min, 1 h, 2 h) · **Classificação máxima** (select limitado à faixa da idade) · **Mensagens diretas** (desligadas / só de quem segue) · **Desvincular** (`Modal (confirm)`).
  - **Visão do menor**: "Sua conta é supervisionada por {responsável mascarado}" + o que o responsável vê (transparência) + pedidos pendentes.
- Componentes usados: `PageHeader`, `SettingsGroup`, `SettingsRow`, `Select`, `ToggleRow`, `Button`, `ConsentCheckbox`, `Modal (confirm)`, `Badge`, `EmptyState`.
- Estados: loading skeleton; token inválido/expirado → "Este convite expirou" + "Pedir novo convite ao menor"; sem vínculos → `EmptyState`; erro → rollback + toast; offline → ações desabilitadas; sucesso aprovar → toast "Compra aprovada" (o menor recebe `guardian_request` resolvida e segue ao checkout).
- Interações e navegação: aprovação de compra gera um checkout em nome do menor pago pelo responsável **ou** libera o checkout do menor — modelo de pagamento a definir (06 §7 B10); o front segue o `nextAction` devolvido.
- Dados (endpoints + tipos): `GET /guardian/invites/:token`; `POST /guardian/invites/:token/accept|decline`; `GET /guardian/children`; `PATCH /guardian/children/:id/controls {dailyLimitMin, maxRating, dmPolicy}`; `GET /guardian/purchase-requests`; `POST /guardian/purchase-requests/:id/approve|decline` → `{ nextAction }`; `DELETE /guardian/children/:id` (adicionados ao 02 §7.17).
- Critérios de aceite: com flag desligada nenhuma entrada de menu nem rota aparece (404); o menor sempre vê que é supervisionado; nenhuma configuração de supervisão pode ser alterada pelo menor.

### SOC-45 — Sobre a TRAMA (identificação do fornecedor)
- Rota: `/sobre` (pública, SSG)
- Modelo de referência: derivada (página de texto no padrão de SOC-36).
- Objetivo: identificação clara do fornecedor exigida no comércio eletrônico (Decreto 7.962/2013, art. 2º) e canais oficiais.
- Layout (de cima p/ baixo): `Logo` · "Sobre a TRAMA" · bloco **Empresa**: razão social, nome fantasia, CNPJ, endereço completo · **Atendimento (SAC)**: e-mail, horário, link "Falar com o suporte" (protocolo) · **Encarregado de dados (DPO)** · **Documentos**: Termos de uso, Privacidade, Termos de compra, Termos do criador, Diretrizes, Política de IA, Cookies · **Transparência**: Relatório de transparência (pós-MVP, oculto até existir) · versão do app.
- Componentes usados: `AppHeader (viewer-sub)`, `SettingsGroup`, `SettingsRow`, `Link`.
- Estados: estática (dados de `GET /legal/company` em build/ISR); erro de build → usa valores do último deploy.
- Interações e navegação: links internos; e-mails com `mailto:`; também linkada do rodapé desktop, do checkout (SOC-15 "Quem vende") e de SOC-25.
- Dados (endpoints + tipos): `GET /legal/company` → `{ legalName, tradeName, cnpj, address, sacEmail, sacHours, dpo }` (adicionado ao 02 §7.17).
- Critérios de aceite: CNPJ e endereço visíveis sem login e a ≤ 1 clique do checkout; página indexável.

### SOC-46 — Decisão de moderação e contestação
- Rota: `/ajuda/decisoes/[decisionId]` (exige login do afetado)
- Modelo de referência: derivada.
- Objetivo: informar o motivo de qualquer remoção/restrição de conteúdo ou conta e permitir contestar (ECA Digital/Marco Civil; estudo legal §7). Usada por espectadores (comentário, mensagem, conta) e criadores (episódio, novela, canal — STU-17/30).
- Layout (de cima p/ baixo): ← "Decisão de moderação" · `InfoCallout (warning)` com a ação ("Seu comentário foi removido" / "Episódio restrito para maiores de 18" / "Conta suspensa até 20/12") · **O que foi afetado** (prévia do conteúdo) · **Motivo** (regra das Diretrizes, com link para a seção) · **Como decidimos** ("Revisão automática" / "Revisão humana") · data · se houver: "Se você não contestar, esta decisão fica definitiva em {data}" · botão **Contestar decisão** → formulário (`Textarea` ≤ 1000 + anexo opcional) → **Enviar contestação** · histórico da contestação (`StatusTimeline`: Enviada → Em revisão humana → Mantida/Revertida).
- Componentes usados: `PageHeader`, `InfoCallout`, `Textarea`, `UploadDropzone`, `Button`, `StatusTimeline`, `ProtocolCard`.
- Estados: loading skeleton; contestação já enviada → mostra só o status; prazo de contestação encerrado → botão oculto com texto; erro → toast mantendo o texto; offline → desabilitado; sucesso → `ProtocolCard` "Contestação CTS-… recebida".
- Interações e navegação: aberta pela notificação `moderation_decision` e pelos links de STU-17/STU-30; revisão de contestação sempre humana (texto informativo).
- Dados (endpoints + tipos): `GET /moderation/decisions/:id` → `ModerationDecision { id, target, action, rule, method:'automated'|'human', createdAt, appealDeadline?, appeal? }`; `POST /moderation/decisions/:id/appeals {message, attachmentIds?}` → `Appeal { id, protocol, status }` (adicionados ao 02 §6.1/§7.17).
- Critérios de aceite: toda remoção/restrição exibida ao afetado tem motivo e regra; contestar em ≤ 2 toques a partir da notificação; resultado da contestação notificado.

---

## 4. Máquina de estados do pagamento

```mermaid
stateDiagram-v2
    [*] --> PaywallAberto: episódio bloqueado / CTA Desbloquear
    PaywallAberto --> Fechado: Agora não / X
    PaywallAberto --> Login: sem sessão
    Login --> PaywallAberto: login ok (reabre com oferta)
    PaywallAberto --> Checkout: oferta selecionada
    Checkout --> CriandoIntent: escolhe Pix / Pagar
    Checkout --> FormCartao: cartão sem salvo
    FormCartao --> CriandoIntent: tokenizado
    CriandoIntent --> PixPendente: method=pix
    CriandoIntent --> Processando: method=card
    CriandoIntent --> Checkout: erro (oferta inválida/rede)
    PixPendente --> Aprovado: payment.updated succeeded
    PixPendente --> Expirado: expiresAt atingido
    PixPendente --> Cancelado: usuário cancela / troca p/ cartão
    Processando --> Desafio3DS: requires3ds
    Desafio3DS --> Processando: concluído
    Desafio3DS --> Recusado: falhou/abandonou
    Processando --> Aprovado
    Processando --> Recusado
    Recusado --> Checkout: tentar outro método
    Recusado --> FormCartao: corrigir dados
    Expirado --> CriandoIntent: gerar novo Pix
    Cancelado --> Checkout
    Aprovado --> EntitlementLiberado: entitlement.granted + invalidação de cache
    EntitlementLiberado --> VoltaAoEpisodio: Continuar assistindo
    VoltaAoEpisodio --> [*]
    Fechado --> [*]
```
Implementação: `usePaymentFlow` (Zustand + TanStack Query) guarda `{ offerId, checkoutId, episodeId, paymentId, status }` em `sessionStorage`; a rota é derivada do status (`statusToRoute`). Fonte da verdade = `GET /payments/:id`; o WS só antecipa. Pix pendente sobrevive a navegação (banner global) e a reload.

## 5. Regras do paywall
1. **Quando abre** (avaliado por `canWatch(episode, entitlements)` antes de carregar o HLS):
   - usuário toca num episódio com cadeado (lista da novela, notificação, link compartilhado, teaser no chat);
   - o episódio livre termina e o próximo é pago (autoplay) — abre após o card "Próximo episódio" (ver ESP), nunca no meio de um vídeo;
   - swipe para o próximo episódio no feed vertical e ele é pago.
2. **Quando NÃO abre**: entitlement do episódio, temporada ou Premium ativo; episódio gratuito (os N primeiros definidos pelo criador, ver STU); criador vendo sua própria novela; modo preview do Studio.
3. **Frequência**: dispensado ("Agora não") não reabre automaticamente para a mesma novela por 24 h na mesma sessão de swipe; reabre sempre que o usuário tocar ativamente num episódio bloqueado.
4. **Oferta padrão**: a marcada `recommended=true` pelo servidor (normalmente temporada); preço proporcional quando já possui parte.
5. **Pix pendente existente** para a oferta: mostrar atalho em vez de criar outro.
6. **Sem login**: mostra preços (transparência), CTA pede login e preserva a intenção.
7. **Menores/conta sem CPF**: se o backend retornar `purchaseBlocked` (`'age'` \| `'guardian_approval'` \| `'no_document'`), CTA desabilitado com motivo ou "Pedir ao responsável" (SOC-14, SOC-44). A regra (menores podem comprar? com aprovação?) é decisão pendente (06 §6 PD1); o front não a calcula.
9. **Sem desbloqueio automático** e sem moedas virtuais; nenhum mecanismo de recompensa aleatória (loot box) — vedado para menores pelo ECA Digital.
10. Episódios gratuitos por novela: quantidade definida pelo criador dentro do intervalo do backend (`pricing-rules`); o front nunca assume um número.
8. Preços nunca calculados no cliente; cliente só exibe.

## 6. Privacidade e moderação que afetam a UI
- **Bloqueio** (mútuo no efeito): o bloqueado não vê meu perfil/comentários, não me envia DM, não aparece em busca de DM; seus comentários somem para mim; conversas existentes ficam somente leitura. Desbloquear não restaura seguidores.
- **Conta privada**: atividade (lista, curtidas, "assistindo") oculta para não seguidores; comentários continuam públicos com nome; botão "Seguir" vira "Solicitar".
- **DM policy**: `canMessage`/`canReply` vindos do servidor controlam botão "Mensagem" no perfil (ver ESP) e o composer; mensagens de não seguidos caem em Pedidos, sem notificação push (só badge).
- **Confirmação de leitura / online**: se o usuário desliga, ele também não vê as do outro (reciprocidade).
- **Denúncias**: sigilosas (nunca reveladas ao criador); após denunciar, o conteúdo some só para o denunciante; protocolo sempre; status acompanhado em SOC-43 (logado) ou SOC-40 (visitante).
- **Decisões de moderação** sobre conteúdo do próprio usuário (comentário removido, conta restrita): notificação `moderation_decision` com motivo e regra violada + botão **Contestar** (SOC-46).
- **Moderação de comentários**: `status=pending` (filtro automático) aparece só para o autor com "Em análise"; `hidden` (pelo criador) aparece só para o autor; `deleted` mostra placeholder "Comentário removido" se tiver respostas, senão some. Filtro de palavras ofensivas pode colocar comentário em "pending" antes de publicar (feedback ao autor).
- **Mensagens**: filtro ofensivo esconde o conteúdo atrás de "Mensagem potencialmente ofensiva · Ver"; links externos com aviso; anexos só de catálogo TRAMA ou imagens (moderadas assincronamente; até aprovação mostram blur para o destinatário).
- **Conteúdo IA**: todo card/thumb compartilhado mantém o selo "Produzida com IA" (ver STU/ESP); denúncia específica de "não sinalizada" e "deepfake de pessoa real".
- **Spoilers**: comentário marcado "Contém spoiler" (toggle no composer) aparece borrado até tocar.
- **Pagamentos**: dados de cartão só no iframe do PSP; nenhum dado de pagamento em analytics/logs/Sentry (scrubbing); CPF mascarado em qualquer exibição (`***.456.789-**`).
- **LGPD**: exportar dados, consentimentos e DPO (SOC-42), excluir conta (SOC-38), cookies (ESP-22); push só após ação explícita do usuário.
- **Menores** (ECA Digital): para `ageBand` < 18 — conta privada e DM restrita por padrão (`Me.protections`), sem recomendações perfiladas, compras conforme `purchaseBlocked`, supervisão (SOC-44) quando houver vínculo.

## 7. Componentes novos necessários (para 01-design-system)

> **Revisão cruzada (06 §2):** sinônimos renomeados para o nome do 01 (`NotificationCard` → `NotificationItem`, `MessageBubble` → `ChatBubble`, `DateSeparator` → `DateDivider`, `OfferOption`/`PaymentMethodOption`/`PlanOption`/`SavedCardOption` → `RadioCard`, `SummaryRows` → `PriceSummary`, `SuccessHero` → `SuccessState`, `StatusChip` → `Badge`, `InfoNote` → `InfoCallout`, `SegmentedControl` → `Tabs (segmented)`); os novos de fato foram incluídos no 01 §4.7/§9.

| Componente | Uso |
|---|---|
| `BottomSheet` (snap points, arraste, focus trap) | Comentários, Compartilhar, Anexar, menus mobile |
| `CommentItem`, `CommentThread`, `CommentComposer`, `PinnedLabel`, `Badge (creator)` | SOC-01 |
| `EmojiPicker` (quick + completo, lazy) | Comentários, chat |
| `ConversationRow`, `Badge (count)`, `SwipeActions` | SOC-02, SOC-05 |
| `ChatHeader`, `ChatBubble`, `ReadReceipt`, `DateDivider`, `TypingIndicator`, `ChatComposer` | SOC-03 |
| `ChatBubble (attachment-video)`, `NovelaAttachmentCard`, `ImageAttachment`, `AttachSheet`, `ConversationPicker` | Chat / Compartilhar |
| `NotificationItem` (thumb wide/circle, ícone de tipo, citação, ponto não lida) | SOC-05 |
| `ShareTargetButton`, `NovelaCard (compact)` | SOC-06 |
| `ReportTargetCard`, `ReportForm` (config por tipo), `InfoCallout` | SOC-07..12 |
| `PaywallModal`, `RadioCard` (radio card + badge + preço riscado), `MoneyText` | SOC-14 |
| `NovelaCard (compact)`, `NovelaCard (compact)`, `PriceSummary`, `RadioCard`, `CouponField`, `SecureNote` | SOC-15 |
| `QRCode`, `CopyField`, `CountdownTimer`, `StepList`, `StatusPulse`, `PendingPixBanner` (global) | SOC-16 |
| `CardField` (wrapper PSP), `RadioCard`, `SavedCardRow`, `CardBrandIcon` | SOC-17, SOC-23 |
| `SuccessState`, `SuccessState (failure)`, `NovelaCard (compact)`, `Badge` (success/pending/refunded/failed) | SOC-18..22 |
| `RadioCard`, `PremiumHero`, `BenefitList` | SOC-24 |
| `SettingsGroup`, `SettingsGroup`, `SettingsRow` (link/value/toggle/danger), `ToggleRow`, `DualToggleRow` (push/e-mail) | SOC-25..38 |
| `CoverPicker (avatar)`, `ImageCropper`, `PasswordStrength`, `OtpInput`, `DeviceRow` | SOC-26/27 |
| `Modal (confirm)` (variante destrutiva rosa), `Toast` com ação "Desfazer", `AuthGateSheet` sheet, `OfflineBanner` | Global |
| `ProtocolCard` (protocolo copiável + prazo), `SellerInfo` (razão social + CNPJ), `PixCharge` (QR dinâmico + copia-e-cola + recebedor + contagem) | SOC-11/15/16/39..46 |

### Stores/hooks propostos (para 02-arquitetura)
`paywallStore` (02 §9.5), `usePaymentFlow`, `useShareSheet`, `useUnreadCounts`, `useRealtime(topic)`, `useOptimisticMessages`, `useEntitlement(episodeId)`, `useSettings` (com espelho em localStorage para player/acessibilidade).

### Pendências para alinhar
1. ~~Rotas finais do player/novela/perfil com ESP~~ — **resolvido na revisão cruzada** (0.1 e tabela de SOC-05).
2. Pix Automático vs. só cartão para recorrência Premium (backend/PSP).
3. Regra de reembolso (7 dias + não assistido) com jurídico — consolidada em 06 §6 (PD5); o front exibe `refundPolicy` do backend.
4. Inconsistência "5 episódios" (07) vs "24 episódios" (08) — decidido: mostrar episódios efetivamente desbloqueados.
5. Ícone "Bloqueados" (bússola no 13) → `Ban`.
