# TRAMA — Plano completo do Frontend (consolidado)

> Rede social de novelas (microdramas de episódios curtos) criadas com IA.
> Status (23/12/2026): planejamento concluído, **Fase 0 (fundação) e Fase 1 (entrada no app) entregues** — ver README. Já existem ~30 telas navegáveis sobre dados de teste; as fases seguintes migram cada uma para o cliente da API. Aguardando as decisões de produto (§4) e o alinhamento com o backend (§5).

## 1. Como os documentos se encaixam

| Doc | O que é | Fonte de verdade para |
|---|---|---|
| [plano/00-briefing-base.md](plano/00-briefing-base.md) | Decisões fixas, identidade observada, inventário dos 16 modelos | Escopo e stack |
| [plano/01-design-system.md](plano/01-design-system.md) | Tokens, tipografia, ~50 componentes, estados, motion, acessibilidade, assets | **Nomes de componentes e tokens** |
| [plano/02-arquitetura.md](plano/02-arquitetura.md) | Pastas, ~100 rotas, guardas, contratos TS, endpoints REST, MSW, Query/Zustand, realtime, upload, player, PWA, testes, CI | **Rotas, endpoints, tipos** |
| [plano/03-espectador.md](plano/03-espectador.md) | 26 telas ESP | Comportamento das telas do espectador |
| [plano/04-social-monetizacao.md](plano/04-social-monetizacao.md) | 46 telas SOC | Social, pagamento, configurações, conformidade |
| [plano/05-studio.md](plano/05-studio.md) | 30 telas STU | TRAMA Studio (criador) |
| [plano/06-revisao-cruzada.md](plano/06-revisao-cruzada.md) | 65 divergências corrigidas, cobertura legal P0, decisões pendentes, 58 perguntas p/ backend, backlog pós-MVP | Rastreabilidade |
| [estudo/01-mercado-microdrama.md](estudo/01-mercado-microdrama.md) | 12 plataformas comparadas, padrões a adotar/evitar, diferenciais | Referência |
| [estudo/02-requisitos-legais-br.md](estudo/02-requisitos-legais-br.md) | ECA Digital, LGPD, ClassInd, CDC, Pix, Marco Civil, acessibilidade (não é parecer jurídico) | Referência |
| [referencias/](referencias/) | Os 16 modelos com nome descritivo | Visual |

## 2. Stack (decidida)
Next.js App Router + TypeScript + Tailwind + shadcn/Radix + lucide · TanStack Query + Zustand · React Hook Form + Zod · MSW (mocks até o backend existir) · hls.js · PWA · Vitest + Playwright.
**Conectar o backend = desligar a flag de mocks e apontar `API_URL`** (dá para fazer por domínio).

## 3. Mapa de telas — 102 telas

**Espectador (ESP-01…26):** Splash · Onboarding · Login · Cadastro · Esqueceu senha · E-mail enviado · Redefinir senha · Gêneros favoritos · Início · Descobrir · Busca · Categoria · Novela · Player vertical · Personagem · Canal do criador · Seguindo · Minha lista · Histórico · Perfil próprio · Perfil público · Cookies (LGPD) · Verificação de idade · Aviso de classificação · Verificar e-mail · Offline.

**Social & Monetização (SOC-01…46):** Comentários · Inbox · Conversa · Nova conversa · Notificações · Compartilhar · Denúncias (episódio, comentário, usuário, novela, enviada, roteador) · Silenciar/bloquear · Paywall · Checkout · Pix · Cartão · Processando · Aprovado · Recusado/expirado · Compras · Recibo · Métodos de pagamento · Premium (atrás de flag) · Configurações + 13 subpáginas · Reembolso · Denúncia por protocolo · Direitos autorais · Privacidade e dados · Minhas denúncias · Supervisão familiar (flag) · Sobre/CNPJ · Contestação de moderação.

**Studio (STU-01…30):** Onboarding criador (Perfil, Direitos, Recebimentos, Conclusão) · Dashboard · Novelas · Nova novela · Rascunhos · Gerenciar novela (Episódios, Detalhes, Personagens, Monetização, Temporadas) · Publicar episódio · Editar episódio · Ações do episódio · Processamento/moderação · Analytics (canal, novela, episódio) · Ganhos · Saque · Extrato · Comentários · Mensagens · Config. do canal · Dados de recebimento/KYC · Notificações · Autoclassificação · Status da conta/contranotificação.

16 telas têm modelo; as outras 86 foram derivadas do mesmo padrão visual.

## 4. Decisões de produto pendentes (suas)
Detalhes e opções em [06 §6](plano/06-revisao-cruzada.md). O front já está preparado de forma configurável para todas.

| # | Decisão | Recomendação |
|---|---|---|
| PD1 | Aceitar menores de 16? | Idade mínima 16, compras bloqueadas para 16–17, Studio só 18+ (validar com jurídico) |
| PD2 | Assinatura Premium no MVP? | Não; flag desligada, medir compra avulsa primeiro |
| PD3 | Episódios grátis por novela | Criador escolhe numa faixa, padrão 3 |
| PD4 | Taxa da plataforma | Decisão do negócio; publicar nos Termos do Criador |
| PD5 | Reembolso | 7 dias se nenhum episódio comprado foi iniciado |
| PD6 | "Temporada completa" | Desbloqueia só os episódios restantes (resolve a divergência 5 vs 24 dos modelos) |
| PD7 | Classificação no consumo | Bloqueio para menores acima da faixa; login p/ 16/18 |
| PD8 | Quem vende | A TRAMA (um CNPJ no checkout/recibo) |
| PD9–12 | Numeração de episódios, verificação de e-mail, cupons, "Humor"×"Comédia" | Derivada da posição · obrigatória p/ comprar e DM · cupons off · "Comédia" |

## 5. Alinhamento com o backend
58 perguntas deduplicadas em [06 §7](plano/06-revisao-cruzada.md) (B01–B58): contratos, paginação, WebSocket, upload multipart, HLS/DRM, PSP de Pix/cartão, KYC, limites (saque mínimo, tamanho de vídeo etc.), `/config` com as regras de negócio.

## 6. Ordem de construção (proposta)
Cada fase entrega telas navegáveis sobre mocks; o backend pode entrar em qualquer fase, domínio a domínio.

| Fase | Entrega | Telas |
|---|---|---|
| F0 — Fundação | Projeto Next, tokens, fontes, componentes `ui`, AppHeader/BottomNav (espectador e Studio), cliente API + MSW + seeds, guardas de rota, CI | — |
| F1 — Entrada | Splash, onboarding, login/cadastro/senha, gêneros, cookies, idade | ESP-01…08, 22, 23, 25 |
| F2 — Assistir | Início, Descobrir, Busca, Categoria, Novela, **Player**, Minha lista, Histórico, Seguindo | ESP-09…19, 24, 26 |
| F3 — Monetização | Paywall → Checkout → Pix/Cartão → Aprovado/Recusado, Compras, Recibo, Reembolso | SOC-14…23, 39 |
| F4 — Social | Comentários, Notificações, Inbox/Chat (realtime), Compartilhar, Denúncias, Perfis | SOC-01…13, 40, 41, 43, 46; ESP-15, 16, 20, 21 |
| F5 — Conta | Configurações e subpáginas, Privacidade/LGPD, Sobre | SOC-25…38, 42, 45 |
| F6 — Studio I | Onboarding do criador, Dashboard, Novelas, Nova novela, Autoclassificação, Gerenciar novela, Personagens, Temporadas, Monetização | STU-01…13, 29 |
| F7 — Studio II | Publicar/editar episódio com upload, processamento/moderação, Analytics, Ganhos/Saque/Extrato, comentários, config., status da conta | STU-14…28, 30 |
| F8 — Polimento | PWA/offline, SEO/OG, acessibilidade WCAG 2.2 AA, performance, E2E dos 12 fluxos críticos | — |
| Pós-MVP | Diferenciais: votação no rumo da história, chat com personagens, aba Teorias, estreia com hora marcada, remix (B-01…B-12) | — |

Fluxos críticos com E2E: onboarding→cadastro, novela→player→paywall→Pix→volta ao episódio, publicar episódio, saque.
