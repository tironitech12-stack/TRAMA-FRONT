# TRAMA — Briefing-base do Frontend

> Documento compartilhado por todos os agentes de planejamento. Todos os planos devem seguir as decisões daqui.

## Produto
**TRAMA** — rede social de novelas (microdramas seriados, episódios curtos de 2–4 min) criadas com IA.
Slogan: "Toda história tem um próximo episódio."
Dois lados:
- **Espectador**: descobre, assiste, segue, comenta, conversa com criadores, compra episódios/temporadas.
- **Criador (TRAMA Studio)**: cria canal, cadastra novelas (flag "Produzida com IA"), publica/agenda episódios, vê analytics, monetiza e saca ganhos.

Idioma principal: pt-BR. Moeda BRL. Pagamento: Pix e cartão de crédito.

## Decisões técnicas (fixas)
- **Next.js (App Router) + TypeScript + Tailwind CSS**, mobile-first, instalável como **PWA**. Layout responsivo até desktop (no desktop: bottom nav vira sidebar).
- Componentes base: **Radix UI / shadcn/ui** estilizados com os tokens TRAMA. Ícones: **lucide-react** (outline, traço 2px).
- Dados: **TanStack Query** (cache/servidor) + **Zustand** (estado de UI: player, sessão, paywall). Formulários: **React Hook Form + Zod**.
- Backend ainda não existe: toda chamada passa por uma camada `src/lib/api` com **contratos TypeScript + schemas Zod**, e **MSW** (Mock Service Worker) servindo mocks até o backend conectar. Trocar mock por API real = trocar a base URL.
- Tempo real (chat, notificações): interface abstrata `realtime` (WebSocket) com mock.
- Player de vídeo: HLS (hls.js) vertical 9:16, estilo feed de microdrama.
- Testes: Vitest + Testing Library; Playwright para fluxos críticos (onboarding, paywall→pagamento, publicar episódio).

## Identidade visual observada nos modelos
- Tema **escuro** único. Fundo ~`#0B0D17`/`#0E1020` (azul-marinho quase preto); superfícies/cards ~`#161A2B` com borda 1px ~`#2A2F45`, cantos 12–16px.
- **Primária roxo** ~`#7C3AED`/`#8B5CF6` (botões cheios, aba ativa, chips ativos, radios, toggles, badges). Gradiente roxo no splash.
- Acentos: **rosa/vermelho** ~`#F43F5E` (gênero "Humor", badge "RECOMENDADO", ponto de notificação, "Sair da conta", aviso de direitos); **verde** ~`#22C55E` (Publicada, Pago, Pagamento aprovado).
- Tipografia: sans geométrica bold para títulos (estilo Montserrat/Plus Jakarta), texto em sans neutra. Logo "TRAMA" com triângulo de play roxo dentro do "A".
- Botões: primário cheio roxo (altura ~52px, raio 12); secundário com contorno; links de texto.
- Inputs: fundo de superfície, borda, rótulo acima, ícone à esquerda, contador de caracteres (ex.: 229/500).
- Arte: personagens 3D de frutas/animais estilo animação (Zé Limão, Tomate, Família Caju, Zé Pomba, Abacate).
- Estados vistos: skeleton com "Carregando…", empty state ilustrado (Minha lista), sucesso (Pagamento aprovado), modal de paywall.

## Navegação
- **App Espectador** — bottom nav: Início · Descobrir · Seguindo · Perfil. Header: logo TRAMA + busca + sino (ponto vermelho = não lidas).
  - Inconsistência nos modelos: ícone de "Seguindo" aparece como coração, camadas e TV. **Decisão: usar coração.** Ícone de Descobrir: bússola.
- **TRAMA Studio** — header "TRAMA | Studio" + sino + avatar; bottom nav: Studio · Novelas · Publicar · Analytics · Ganhos.

## Inventário dos modelos (docs/referencias)
| # | Arquivo | Tela |
|---|---|---|
| 01 | 01-splash.jpeg | Splash com barra de progresso |
| 02 | 02-onboarding.jpeg | Onboarding carrossel (3 slides, Pular, Começar, Já tenho conta) |
| 03 | 03-esqueceu-senha.jpeg | Esqueceu a senha |
| 04 | 04-home-loading.jpeg | Início em loading (chips, hero carrossel, Continuar assistindo, Em alta na TRAMA) |
| 05 | 05-descobrir.jpeg | Descobrir (busca, chips de gênero, Em alta na busca, Explore por categoria) |
| 06 | 06-notificacoes.jpeg | Notificações (Todas/Novelas/Interações, agrupadas Hoje/Ontem) |
| 07 | 07-novela-paywall.jpeg | Página da novela (Episódios/Sobre/Relacionados) + modal paywall |
| 08 | 08-pagamento.jpeg | Pagamento (Pix/Cartão, resumo) |
| 09 | 09-pagamento-aprovado.jpeg | Pagamento aprovado |
| 10 | 10-denunciar.jpeg | Denunciar episódio |
| 11 | 11-chat-criador.jpeg | Chat (DM) com criador, com anexo de teaser |
| 12 | 12-minha-lista-vazia.jpeg | Minha lista (vazia) |
| 13 | 13-configuracoes.jpeg | Configurações |
| 14 | 14-studio-comece-a-criar.jpeg | Studio: onboarding do criador (etapa 1/3 Perfil → Direitos → Recebimentos) |
| 15 | 15-studio-nova-novela.jpeg | Studio: Nova novela |
| 16 | 16-studio-gerenciar-novela.jpeg | Studio: gerenciar novela (episódios, status, arrastar p/ reordenar) |

## Divisão do planejamento (um agente por parte)
| Arquivo | Responsável | Escopo |
|---|---|---|
| 01-design-system.md | Agente Design System | tokens, tipografia, componentes, estados, motion, acessibilidade |
| 02-arquitetura.md | Agente Arquitetura | estrutura de pastas, rotas, camada de dados/API/mocks, auth, PWA, testes, perf |
| 03-espectador.md | Agente Espectador | auth, onboarding, Início, Descobrir/Busca, Novela, Player, Seguindo, Minha lista, Perfil |
| 04-social-monetizacao.md | Agente Social & Monetização | comentários, chat/inbox, notificações, denúncia, paywall, pagamento, compras, configurações |
| 05-studio.md | Agente Studio | onboarding criador, dashboard, novelas, nova novela, publicar episódio, analytics, ganhos |

## Formato obrigatório de cada tela (nos planos 03, 04, 05)
```
### <ID> — <Nome da tela>
- Rota: /caminho/[param]
- Modelo de referência: <arquivo> | "derivada" (não existe modelo; desenhada a partir do padrão)
- Objetivo:
- Layout (de cima p/ baixo):
- Componentes usados: (nomes do design system)
- Estados: loading / vazio / erro / sucesso / offline (o que aparece em cada)
- Interações e navegação:
- Dados (endpoints + tipos): GET /..., POST /...
- Critérios de aceite:
```
IDs: ESP-xx (espectador), SOC-xx (social & monetização), STU-xx (studio).
