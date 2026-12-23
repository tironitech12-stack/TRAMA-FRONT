# 01 — Estudo de mercado: microdramas e vídeo curto seriado (foco em frontend/UX)

> Pesquisa feita em 17/12/2026 para orientar os planos 03 (Espectador), 04 (Social & Monetização) e 05 (Studio) da TRAMA.
> As fontes são sobretudo imprensa, blogs do setor, páginas de lojas e avaliações de usuários. Preços e limites mudam toda hora: trate os números como **retrato da época**, não como especificação. As referências às telas usam os prefixos do briefing (ESP / SOC / STU); os IDs numéricos finais ficam a cargo de cada plano.

---

## 1. Contexto rápido

- **Mercado global:** microdramas faturaram cerca de US$ 11 bi em 2025 (Omdia), com projeção de chegar a US$ 32 bi até 2031 (Media Partners Asia) [B1]. ReelShort teve ~US$ 1,2 bi de gasto bruto em 2025; DramaBox ~US$ 276 mi [T1].
- **Brasil:** o formato chegou pelo Kwai (TeleKwai, 2022) e TikTok. O Kwai Brasil tem mais de 60 mi de MAU, 75 min/dia de uso médio, e cada título TeleKwai faz em média ~5 mi de views; é gratuito, bancado por anúncio e branded content [K1]. O TikTok lançou o **PineDrama** (app dedicado) com Brasil entre os primeiros países [F1][T2]. SBT (Refollow), Globo, produtoras com selos próprios (9Linhas) e uma plataforma nacional (Tele Tele) entraram no jogo [B1][B2][B3].
- **IA já é a norma na oferta:** relatos apontam IA em >90% dos novos microdramas na China, ~490 mil títulos lançados em 9 meses de 2026 e só ~0,5% com sucesso comercial [A1][A2]. Fora da China, a MPA estima que IA responda por ~3/4 dos novos títulos em 2026 [A3]. Holywater (MyMuse) diz que séries de IA convertem assinantes em taxa parecida com séries com atores [A4]. **Character.ai** lançou "c.ai Series": microdramas de IA com chat com os personagens após cada episódio (18+, personagens limitados ao que já foi revelado na tela, para não dar spoiler) [C1][C2].
- **Netflix** lançou em abr/2026 o feed vertical "Clips" no app mobile (trechos de originais, salvar em Minha Lista, compartilhar), confirmando o vertical como porta de descoberta [N1][N2].

**Implicação para a TRAMA:** "novela feita com IA" deixa de ser diferencial sozinho — o volume é enorme e a qualidade média é baixa. O diferencial tem de ser **curadoria, transparência, preço justo e camada social** (comunidade em torno de cada novela e do criador).

---

## 2. Tabela comparativa

| Plataforma | Formato / player | Gratuito | Paywall e preço | Moeda / bônus | Assinatura | Social | Criadores | Sinalização de IA |
|---|---|---|---|---|---|---|---|---|
| **ReelShort** | Vertical 9:16, episódios ~1–3 min, autoplay do próximo | Primeiros episódios grátis | Por episódio (blog estima ~18 moedas na 2ª metade) [R2]; trava no cliffhanger [U1] | Moedas + "reward coins"; check-in diário; ~5 anúncios/dia para desbloquear [R1][R3] | VIP semanal (~US$ 5,99–19,99) e anual (~US$ 99,99) [R2][P1] | Curtir, salvar, compartilhar | Estúdio próprio (Crazy Maple); sem UGC | Não destacada |
| **DramaBox** | Igual ao acima | Primeiros episódios grátis | Por episódio em moedas | Moedas com validade (relato de 30 dias para algumas) [R4]; check-in | Membership US$ 5,99–19,99 [P1]; relatos de "dupla cobrança" (assinante ainda topa com paywall) [U1] | Curtir, salvar | Estúdio/licenciamento | Não destacada |
| **ShortMax** | Igual | Primeiros grátis | Moedas por episódio | Coins + bonus coins (bônus só desbloqueia, não vira dinheiro) [R3] | Semanal US$ 9,99 / 19,99 [P1] | Básico | Estúdio | Não destacada |
| **GoodShort** | Igual | Primeiros grátis | Moedas | Pacotes 500 = US$ 4,99 … 1.500 = US$ 14,99 [P1] | Semanal US$ 5,99–19,99; **anual como padrão** (dark pattern) [U1] | Básico; muitos pop-ups de upsell | Estúdio | Não destacada |
| **FlexTV** | Igual | Primeiros grátis | Moedas | Coins + VIP | VIP | Básico | Estúdio | Não destacada |
| **My Drama (Holywater)** | Vertical; "AI-first" | 5–10 grátis | 99 moedas/ep; série de 72 ep ≈ US$ 61–66 [P1] | Tarefas até 180 moedas/dia, **expiram em 7 dias** [P1][R3] | Semanal | Básico | Estúdio + MyMuse (IA) | Plataforma IA separada (MyMuse) [A4] |
| **PineDrama (TikTok)** | Interface tipo TikTok, ~1 min/ep, reprodução contínua | Gratuito no lançamento | Sem paywall no lançamento; anúncios entre episódios relatados depois [E1][T2] | — | — | Reações estilo TikTok; login com conta TikTok [T2] | Parceiros | Herda política do TikTok |
| **TikTok Series** | Coleção paga dentro do perfil | Prévia | Criador define preço (~US$ 1–190), até 80 vídeos [TS1] | — | — | Completo (TikTok) | **UGC: qualquer criador elegível vende** | Rótulo "AI-generated" (criador + automático via C2PA) [AI1] |
| **Kwai / TeleKwai** | Feed vertical, eps ≤ 2 min, gancho nos primeiros 3 s | 100% grátis | Sem paywall (anúncio + branded + e-commerce integrado) [K1] | — | — | Forte: filtros/efeitos para fã criar conteúdo sobre a série [K1] | Marketplace com 5.000+ criadores [K1] | IA usada (dublagem/produção Kuaishou), sinalização não documentada |
| **Netflix Clips** | Feed vertical de trechos; série completa em horizontal | Assinantes | Assinatura | — | Netflix | Salvar, compartilhar | — | — |
| **c.ai Series (Character.ai)** | Microdrama IA + **chat com personagem pós-episódio** | Parcial | Assinatura c.ai+ | — | Sim | Conversa com elenco, roleplay | Estúdio próprio | Produto é IA por definição [C1] |
| **Picsart TV** | Microdrama interativo | — | — | — | — | **Votar no caminho, ver finais de outros, escrever cenas** [I1] | UGC de ramificações | IA |

Dados agregados do setor (RevenueCat) [RC1]: 93% dos apps de microdrama têm compra avulsa, 86% assinatura e 67% anúncio; quem usa os três concentra ~93% da receita. Conversão para pagante em 35 dias: **5,5%** (vs. 1,6% em entretenimento). Planos semanais = 88,5% da receita recorrente. **Mas a retenção é fraca:** 1ª renovação 31% (vs. 44%) e retenção em 6 meses 1,8% (vs. 8%). Ou seja: o modelo "trava no cliffhanger + semanal caro" monetiza rápido e queima o usuário.

---

## 3. Padrões de frontend/UX observados

### 3.1 Player vertical
- Tela cheia 9:16, tudo sobreposto ao vídeo: título + "Ep. 12/60" embaixo, barra de progresso fina, coluna direita com ações (curtir, salvar na lista, episódios, compartilhar). Swipe vertical = próximo/anterior episódio da **mesma** novela; feed de descoberta é outro contexto [V1][T2].
- **Autoplay** contínuo do próximo episódio é padrão; TikTok/PineDrama somam uma fila e um trilho "próximo da série", mais perto da TV do que do feed infinito [FD1].
- Seletor de episódios em bottom sheet com grade numerada (faixas 1–30, 31–60…) e cadeado nos bloqueados (padrão comum nos apps; sem teardown oficial).
- Gancho nos **3 primeiros segundos** e cliffhanger nos últimos [K1][HF1].

### 3.2 Paywall
- Aparece **no fim do episódio grátis, no cliffhanger**, contextual à novela [RC1][U1].
- Opções empilhadas: pagar em moedas / ver anúncio / assinar VIP. Toggle "desbloquear o próximo automaticamente" existe e é fonte de cobrança não percebida [Q1].
- Na TRAMA (modelo 07) já está definido: episódio R$ 2,90 ou temporada R$ 14,90, Pix ou cartão — preço em reais, sem moeda virtual.

### 3.3 Monetização e retenção
- Moedas pagas + moedas bônus (com validade), check-in diário, tarefas, roleta, ofertas relâmpago, anúncio recompensado (~5/dia), VIP semanal [R1][R3][P1][U1].
- Lock-screen activities / notificações de novo episódio (DramaBox, My Drama, GoodShort) [RC1].

### 3.4 Social
- Na maioria dos apps chineses/americanos o social é raso (curtir/salvar/compartilhar). O social forte está em Kwai/TikTok (comentários, duetos, filtros de fã), Character.ai (conversar com personagens) e Picsart TV (votar e remixar finais) [K1][C1][I1].

### 3.5 Criadores
- Apps grandes são estúdios fechados. Os modelos abertos são TikTok Series (criador define preço, até 80 vídeos) [TS1], marketplace do Kwai [K1] e plataformas IA-nativas (StoReel Canvas, DramaBuddy da China Literature) [A5][A6].

### 3.6 Sinalização de IA
- Referência de mercado: **TikTok** — rótulo do criador ("criador marcou como gerado por IA") + rótulo automático quando detecta metadados **C2PA/Content Credentials**, além de marca d'água invisível [AI1][AI2]. YouTube exige marcação no upload para conteúdo sintético realista [AI3].
- Os apps de microdrama em geral **não sinalizam** IA — e uma queixa recorrente é catálogo repetitivo/tradução automática (17% das avaliações negativas) [U1].

---

## 4. Padrões que a TRAMA deve adotar

| # | Padrão | Justificativa | Onde entra |
|---|---|---|---|
| P1 | **Player 9:16 com overlay mínimo**: título, "Ep. x/y", progresso, coluna direita (curtir, comentar, Minha lista, episódios, compartilhar); toque = pausar; swipe ↑/↓ = próximo/anterior episódio da mesma novela; toque duplo = curtir | Padrão consolidado de todo o setor; reduz curva de aprendizado | ESP – Player |
| P2 | **Autoplay do próximo episódio com contagem regressiva (5 s) e "Próximo episódio" visível**, sem cobrar sozinho | Retenção por binge sem cobrança surpresa | ESP – Player |
| P3 | **Bottom sheet de episódios** em grade numerada com faixas, estados: assistido / em andamento / grátis / comprado / bloqueado (cadeado + preço) | Navegação rápida em novelas longas; preço visível antes do clique | ESP – Player, ESP – Novela (aba Episódios) |
| P4 | **Primeiros 3–5 episódios grátis** (definido pelo criador, com padrão sugerido) e paywall no fim do último grátis | Conversão comprovada (5,5% em 35 dias) [RC1] | ESP – Player → SOC – Paywall; STU – Nova novela (campo "episódios grátis") |
| P5 | **Paywall contextual em bottom sheet**: capa + "Ep. 6 de 40", duas opções claras (episódio R$ 2,90 · temporada R$ 14,90 com economia calculada, ex.: "R$ 0,37/ep"), Pix como padrão, cartão secundário | Preço em reais = sem opacidade; temporada como âncora de valor | SOC – Paywall, SOC – Pagamento |
| P6 | **Pix com QR + copia-e-cola + contador de expiração + confirmação automática por polling/realtime**, voltando direto para o episódio desbloqueado | Pix é o meio dominante no Brasil; fricção mínima entre pagar e assistir | SOC – Pagamento, SOC – Pagamento aprovado |
| P7 | **"Continuar assistindo"** com progresso por episódio e retomada exata | Retenção básica de streaming | ESP – Início, ESP – Perfil |
| P8 | **Notificação de novo episódio** (push PWA + sino) para novelas seguidas, com agenda visível ("Ep. 13 sexta, 20h") | Hábito tipo novela das 9; lock-screen/push citados como tática de retenção [RC1] | SOC – Notificações; ESP – Novela; STU – Publicar (agendamento) |
| P9 | **Feed de descoberta vertical** (trailers/1º episódio) separado do player de novela, com CTA "Assistir do Ep. 1" | Netflix Clips e PineDrama validam o vertical como vitrine [N1][T2] | ESP – Início / Descobrir |
| P10 | **Selo "Produzida com IA"** fixo na página da novela e discreto no player (ícone + tooltip), marcado pelo criador no cadastro, com espaço para Content Credentials/C2PA no futuro | Alinha com TikTok/YouTube [AI1][AI3]; transparência como marca | STU – Nova novela; ESP – Novela; ESP – Player |
| P11 | **Ganchos de série**: tela de fim de episódio com "Próximo episódio", contagem de comentários e pergunta da comunidade | Aproveita o pico de curiosidade sem truque de cobrança | ESP – Player (fim de episódio) |
| P12 | **Studio com analytics de retenção por episódio** (onde o público abandona, conversão do paywall por episódio) | Criador precisa saber onde colocar o paywall e o gancho; nenhum concorrente aberto entrega isso bem | STU – Analytics |
| P13 | **Criador define preço dentro de faixas** (como TikTok Series) mas com padrões TRAMA (R$ 2,90 / R$ 14,90) | Flexibilidade com coerência de preço | STU – Nova novela / Gerenciar novela; STU – Ganhos |

---

## 5. Antipadrões a evitar

| # | Antipadrão (visto no mercado) | Por que evitar | O que a TRAMA faz no lugar |
|---|---|---|---|
| X1 | **Moeda virtual opaca** (99 moedas/ep, pacotes que não fecham com o preço do episódio) [P1][U1] | Esconde o custo real; 29% das reclamações | Preço sempre em **R$**; sem moeda virtual. Se um dia houver crédito, mostrar o equivalente em reais |
| X2 | **Moedas bônus que expiram em 7 dias** e check-in como isca [P1][U1] | Pressão artificial; mina confiança | Recompensas sem prazo agressivo (ex.: "1 episódio grátis por convite") com regras claras |
| X3 | **Auto-desbloqueio ligado por padrão** [Q1] | Cobrança não percebida no autoplay | Toda compra exige toque explícito; "comprar próximos automaticamente" só opt-in, com teto e aviso |
| X4 | **Teste grátis que renova sozinho, anual como padrão, cancelamento escondido** (23% das reclamações) [U1] | Gera chargeback e reclamação no Procon/Reclame Aqui | Se houver assinatura: plano mais barato pré-selecionado, data de cobrança visível, cancelamento em 2 toques em Configurações |
| X5 | **Dupla cobrança**: assinante continua vendo paywall/anúncio [U1] | Sensação de golpe | Comprou = acesso permanente àquele episódio/temporada; mostrar "Comprado" no episódio |
| X6 | **Pop-ups de upsell em excesso, roleta, ofertas relâmpago com contador falso** [U1] | Ruído e manipulação | No máximo um paywall por contexto; ofertas reais com prazo real |
| X7 | **Escolha "boa" paga em história interativa** (ex.: a heroína enfrentar o agressor custa fichas) [T1] | Monetiza o desconforto moral; péssima imagem | Votações da comunidade gratuitas; monetização fora da escolha narrativa |
| X8 | **Cobrar de novo ao rever episódio** (relatos) [Q1] | Quebra de confiança | Biblioteca "Meus episódios" com tudo que foi comprado |
| X9 | **Catálogo em massa sem curadoria** (IA repetitiva, tradução automática — 17% das queixas) [U1][A1] | O risco nº 1 de uma rede de IA | Curadoria editorial, ranking por qualidade/retenção, denúncia de "conteúdo de baixa qualidade/spam" |
| X10 | **Monetização agressiva para menores** | ECA Digital (Lei 15.211/2025, em vigor desde mar/2026) exige verificação de idade confiável e restringe mecânicas tipo loot box para menores [L1][L2] | Gate de idade no cadastro, compras/chat 18+ conforme parecer jurídico, sem mecânicas de sorteio |

---

## 6. Oportunidades de diferenciação (rede SOCIAL de novelas de IA)

| # | Oportunidade | Referência | Proposta de UX | Tela |
|---|---|---|---|---|
| D1 | **Conversar com personagens** depois do episódio | c.ai Series [C1][C2] | Botão "Falar com Zé Limão" no fim do episódio; chat limitado ao que já foi ao ar (anti-spoiler); 18+ no início. Ponto de monetização natural (premium) sem travar a história | Nova: ESP/SOC – Chat com personagem (derivada do SOC – Chat com criador) |
| D2 | **Votar no rumo da história** | Picsart TV, Whatifi [I1] | Enquete no fim do episódio ("O que Tomate deve fazer?"), resultado ao vivo, criador vê o voto no Studio e produz o próximo episódio com IA. **Votação grátis** (ver X7) | ESP – Player (fim de ep.), ESP – Novela; STU – Analytics/Enquetes |
| D3 | **Comentários por episódio com marcação de tempo** ("aos 1:32…") e reações em momentos | Kwai/TikTok | Comentários no bottom sheet com aba "Teorias" e spoiler escondido por padrão | SOC – Comentários |
| D4 | **Remix / spin-off da comunidade** | Picsart TV, Kwai (filtros de fã) [I1][K1] | Criador libera "Permitir remix" no Studio; fãs criam episódio alternativo/final paralelo com crédito e divisão de receita ao original | STU – Nova novela (permissão); ESP – Novela (aba "Remixes") |
| D5 | **Transparência de IA como valor** | TikTok C2PA [AI1] | Aba "Como foi feita" na novela (ferramentas usadas, roteiro humano/IA, direitos), selo verificado; reforça o aviso de direitos do Studio (modelo 14) | ESP – Novela (aba Sobre); STU – Onboarding (Direitos) |
| D6 | **Preço justo como marca** | Contraponto a [U1][T1] | Comunicação "Sem moedas. Você paga em reais e o episódio é seu." no onboarding e no paywall | ESP – Onboarding; SOC – Paywall |
| D7 | **Hábito de novela brasileira** | Novela das 9, TeleKwai [K1] | "Estreia hoje às 21h" com contagem regressiva, lembrete e sala de estreia com comentários ao vivo | ESP – Início; SOC – Notificações |
| D8 | **Criador próximo do fã** | DM do modelo 11 | DM com criador, bastidores/teasers exclusivos, apoio direto (gorjeta) | SOC – Chat; STU – Ganhos |
| D9 | **Pagamento por indicação** | — | "Compartilhe o Ep. 1 — se 3 amigos assistirem, você ganha o Ep. 6" (regra clara, sem prazo agressivo) | ESP – Player (compartilhar); SOC – Paywall |
| D10 | **Studio com insights acionáveis** | Lacuna do mercado | Curva de retenção por episódio, onde o paywall perde gente, resultado de enquetes, comentários mais curtidos | STU – Analytics |

---

## 7. Fontes

- [B1] Claro — Novelas verticais: https://www.claro.com.br/blog/tv/novelas-verticais
- [B2] Meio & Mensagem — Do amador ao estúdio: https://www.meioemensagem.com.br/midia/do-amador-ao-estudio-produtoras-criam-hubs-de-microdramas
- [B3] Meio & Mensagem — Revolução vertical: https://www.meioemensagem.com.br/videos/revolucao-vertical-o-boom-dos-microdramas-no-brasil
- [F1] Forbes Brasil — PineDrama: https://forbes.com.br/forbes-mkt/2026/02/tudo-o-que-voce-precisa-saber-sobre-o-pinedrama-app-de-novelas-verticais-do-tiktok/
- [K1] C21 Media — Kwai Brazil taps the microdrama trend: https://www.c21media.net/department/content-americas/kwai-brazil-taps-the-microdrama-trend/
- [T1] TechCrunch — Microdramas vão faturar bilhões: https://techcrunch.com/2026/01/23/tiktok-like-microdramas-are-going-to-make-billions-this-year-even-though-they-kind-of-suck/
- [T2] TechCrunch — PineDrama: https://techcrunch.com/2026/01/16/tiktok-quietly-launches-a-micro-drama-app-called-pinedrama/
- [E1] Epidemic Sound — What is PineDrama: https://www.epidemicsound.com/blog/what-is-pinedrama-and-how-does-it-work/
- [RC1] RevenueCat — Short drama acquisition & monetization: https://www.revenuecat.com/blog/growth/short-drama-mobile-acquisition-monetization
- [P1] Appy Pie — How micro drama apps make money (30 apps): https://www.appypie.com/blog/how-micro-drama-apps-make-money
- [U1] Unstar — Short drama apps ranked 2026 (análise de avaliações): https://unstar.app/blog/reelshort-dramabox-shortmax-goodshort-flextv-short-drama-apps-ranked-2026
- [R1] ReelShort na App Store: https://apps.apple.com/us/app/reelshort/id1636235979
- [R2] LootBar — ReelShort subscription price: https://www.lootbar.com/blog/en/reelshort-subscription-price-explained.html
- [R3] MAF — Microdramas e rewarded ads: https://maf.ad/en/blog/microdramas-rewarded-advertising/
- [R4] AirDroid — DramaBox subscriptions: https://www.airdroid.com/app-tips/cancel-dramabox-subscriptions/
- [Q1] Guia de auto-unlock/autoplay (fonte de terceiro, não verificada): https://www.qwe.edu.pl/tutorial/free-short-drama-app/
- [V1] VPlayed — Vertical micro drama app: https://www.vplayed.com/blog/create-vertical-micro-drama-streaming-app/
- [FD1] Film Daily — TikTok vertical to TV: https://filmdaily.co/news/microdrama-rules-as-tiktok-turns-vertical-to-tv/
- [HF1] High on Films — The 9:16 cliffhanger: https://www.highonfilms.com/the-916-cliffhanger-how-vertical-microdramas-rewrote-serialized-melodrama/
- [N1] Netflix — Novidades no mobile: https://about.netflix.com/en/news/introducing-exciting-new-ways-to-find-and-enjoy-your-next-favorite-on-mobile
- [N2] TechCrunch — Netflix Clips: https://techcrunch.com/2026/04/30/netflix-wants-you-to-watch-clips-its-tiktok-like-vertical-video-feed/
- [TS1] TechCrunch — TikTok Series paywall: https://techcrunch.com/2023/03/07/tiktoks-new-series-feature-lets-creators-put-content-behind-a-paywall/
- [C1] Digital Trends — Character.ai microdramas: https://www.digitaltrends.com/movies/character-ai-now-lets-you-watch-ai-microdrama-and-even-talk-to-the-cast/
- [C2] Gizmodo — Microdramas that talk back: https://gizmodo.com/character-ais-latest-bet-is-microdramas-that-talk-back-2000783729
- [I1] Picsart TV: https://picsart.com/picsart-tv/
- [A1] Business Today — China 490 mil microdramas de IA: https://www.businesstoday.com.my/2026/11/29/china-releases-490000-ai-micro-drama-in-nine-months-serving-850-million-cumulative-viewers/
- [A2] Caixin — Como a IA tomou os microdramas: https://www.caixinglobal.com/2026-06-01/cover-story-how-ai-took-over-chinas-micro-drama-industry-in-90-days-102449814.html
- [A3] Inc42 — IA e microdramas na Índia: https://inc42.com/features/the-year-ai-rewrote-indias-microdrama-script/
- [A4] TheWrap — Microseries economy 2026: https://www.thewrap.com/industry-news/industry-trends/microseries-economy-report-2026-ai-verticals/
- [A5] StoReel Canvas: https://agtechdata.uga.edu/storeel-launches-canvas-ai-platform-for-microdrama-creators/
- [A6] KrASIA — China Literature e criadores de IA: https://kr-asia.com/china-literature-opens-its-ip-library-to-solo-ai-creators
- [AI1] TikTok — About AI-generated content: https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content
- [AI2] TikTok Newsroom — More ways to spot AI content (nov/2025): https://newsroom.tiktok.com/more-ways-to-spot-shape-and-understand-ai-content?lang=en
- [AI3] Fortune — TikTok/YouTube rótulos de IA: https://fortune.com/2024/05/09/tiktok-deepfakes-ai-labels-content-credentials-adobe/
- [L1] Congresso em Foco — ECA Digital entra em vigor: https://www.congressoemfoco.com.br/noticia/117235/eca-digital-entra-em-vigor-o-que-muda-com-a-nova-lei
- [L2] Migalhas — Verificação de idade obrigatória: https://www.migalhas.com.br/depeso/461777/verificacao-de-idade-obrigatoria-nos-games-e-agora

> Ressalvas: números de receita e de preço vêm de consultorias e blogs com metodologias próprias; detalhes de paywall/auto-unlock vêm em parte de avaliações de usuários. O alcance exato do ECA Digital sobre compras e chat deve ser validado com jurídico.
