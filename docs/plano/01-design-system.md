# TRAMA — 01 · Design System

> Responsável: Agente Design System. Segue `00-briefing-base.md`. Fonte: os 16 modelos de `docs/referencias/`.
> Tudo aqui é **contrato** para os planos 03/04/05: telas só podem usar componentes e tokens listados. Componente novo = adicionar aqui primeiro.

---

## 1. Princípios

1. **Escuro, cinematográfico, colorido pelo conteúdo.** A UI é azul-marinho neutra; a cor vem das capas 3D. Roxo é a única cor de ação.
2. **Regra 60-30-10:** 60% `bg`/`surface`, 30% texto e bordas, 10% roxo (CTA, item ativo, seleção). Rosa e verde só como sinal semântico, nunca decorativo.
3. **Elevação por borda, não por sombra.** Cards são `surface` + borda 1px. Sombra só em overlays (modal, sheet, toast, menu).
4. **Mobile-first, polegar-first.** CTAs principais em largura total na base do conteúdo; alvos ≥ 44px.
5. **Sem glassmorfismo, sem gradientes em CTA.** Gradiente roxo é permitido apenas no Splash, no fundo do SuccessState e no overlay inferior de capas (para legibilidade).

---

## 2. Tokens

### 2.1 Cores (valores medidos nos modelos e ajustados para contraste AA)

| Token | Hex | Uso | Observado em |
|---|---|---|---|
| `bg` | `#0B0D17` | fundo de todas as telas | todos |
| `bg-elevated` | `#0F1220` | header e bottom nav (separados por `border`) | 04, 06, 14 |
| `surface` | `#151827` | cards, inputs, linhas de lista, grupos de settings | 05, 06, 08, 13 |
| `surface-2` | `#1E2236` | bolha recebida do chat, chip inativo preenchido, hover de linha, modal | 07, 11 |
| `surface-3` | `#272C44` | skeleton base, pressed de linha, trilho de progress/toggle off | 04 |
| `border` | `#2A2F45` | borda de card, divisórias, separador header/nav (decorativa) | todos |
| `border-strong` | `#5E6690` | borda de input, botão secundário, chip outline (≥3:1 vs surface) | 03, 05, 10, 15 |
| `text-primary` | `#F5F6FA` | títulos, texto principal | — |
| `text-secondary` | `#B4B8CC` | descrições, sinopse, metadados | 05, 06 |
| `text-muted` | `#9096B0` | timestamps, placeholders, contadores, rótulos de seção (CONTA) | 06, 10, 13 |
| `text-on-primary` | `#FFFFFF` | texto/ícone sobre roxo | — |
| `primary` | `#7C3AED` | botão primário, chip/aba ativa, radio/toggle on, bolha enviada | todos |
| `primary-hover` | `#6D28D9` | hover (escurece — mantém contraste do texto branco) | — |
| `primary-pressed` | `#5B21B6` | active/pressed | — |
| `primary-text` | `#A78BFA` | links de texto, aba ativa sublinhada, ícones de settings, item ativo da nav, "Studio" | 06, 13, 16 |
| `primary-subtle` | `#2E1F5E` | fundo de badge roxo ("Série em andamento", "Agendado"), RadioCard selecionado | 07, 09, 16 |
| `primary-ring` | `#C4B5FD` | anel de foco | — |
| `accent-pink` | `#F43F5E` | ponto de notificação, ícone de aviso de direitos, sublinhado decorativo (14) | 04, 14, 15 |
| `accent-pink-text` | `#FB7185` | texto de gênero "Humor" e afins em fundo escuro | 05 |
| `accent-pink-strong` | `#E11D48` | fundo do badge "RECOMENDADO" (texto branco) | 07 |
| `success` | `#22C55E` | ícone de check, borda de badge Pago/Publicada | 09, 16 |
| `success-text` | `#4ADE80` | texto em badge de sucesso | 09, 16 |
| `success-subtle` | `#0F2A1C` | fundo de badge Pago/Publicada | 09, 16 |
| `warning` | `#FBBF24` | avisos (saque pendente, conexão instável) | derivado |
| `warning-subtle` | `#2E2410` | fundo de banner de aviso | derivado |
| `danger` | `#E11D48` | fundo de botão destrutivo | derivado |
| `danger-text` | `#F87171` | "Sair da conta", erro de campo, texto destrutivo | 13 |
| `danger-subtle` | `#2A1220` | fundo do card "Declaração de direitos", banner de erro | 15 |
| `overlay` | `rgba(5,6,12,0.72)` | scrim de modal/sheet | 07 |
| `scrim-cover` | `linear-gradient(180deg, transparent 40%, rgba(11,13,23,.92) 100%)` | base das capas com texto por cima | 02, 07 |

Gradientes de marca (uso restrito):
- `gradient-splash`: `radial-gradient(60% 50% at 50% 45%, #4C1D95 0%, #1A0B3D 55%, #0B0D17 100%)`.
- `gradient-success-glow`: `radial-gradient(50% 40% at 50% 0%, rgba(124,58,237,.35), transparent)` (topo do SuccessState, 09).

Cores de **gênero** (apenas texto do metadado e CategoryTile; nunca em botões):
| Gênero | Texto (sobre surface) | Tile (fundo) |
|---|---|---|
| Comédia/Humor | `#FB7185` | `#7C3AED → #A855F7` |
| Drama | `#F9A8D4` | `#E11D48 → #F472B6` |
| Ficção | `#93C5FD` | `#1E1B4B → #4338CA` |
| Aventura | `#86EFAC` | `#065F46 → #0EA5E9` |
| Fantasia | `#C4B5FD` | `#5B21B6 → #DB2777` |
| Surreal | `#FDE68A` | `#7C2D12 → #A21CAF` |

### 2.2 Espaçamento (base 4, ritmo 8)

`space-0:0 · 0.5:2 · 1:4 · 2:8 · 3:12 · 4:16 · 5:20 · 6:24 · 8:32 · 10:40 · 12:48 · 16:64` (px). Usa-se a escala padrão do Tailwind (já é base 4).

Regras de layout extraídas:
- Margem lateral da tela: **16px** (mobile), 24px (≥ md), conteúdo máx. 1200px no desktop.
- Gap entre cards de lista: **12px**. Gap em carrossel horizontal: 12px. Grid de categorias: 12px.
- Padding interno de card: **16px** (12px em linhas compactas EpisodeRow/NotificationItem).
- Título de seção → conteúdo: 12px. Entre seções: **24px**.
- Rótulo → input: 8px. Entre campos: 16px. Último campo → CTA: 24px.

### 2.3 Raios

| Token | px | Uso |
|---|---|---|
| `radius-xs` | 6 | badge de duração (3:42), tags pequenas |
| `radius-sm` | 8 | thumbnails dentro de linhas, IconButton quadrado |
| `radius-md` | 12 | **botões, inputs, select, textarea**, RadioCard, thumbs |
| `radius-lg` | 16 | cards, NovelaCard, grupos de settings, CategoryTile |
| `radius-xl` | 20 | Modal, BottomSheet (cantos superiores), bolhas do chat |
| `radius-full` | 9999 | chips, badges, avatar, toggle, FAB de envio, play circular |

### 2.4 Elevação

| Token | Valor | Uso |
|---|---|---|
| `elev-0` | nenhuma; `border` 1px | cards, linhas |
| `elev-1` | `0 4px 12px rgba(0,0,0,.35)` | dropdown/Select aberto, menu de contexto |
| `elev-2` | `0 12px 32px rgba(0,0,0,.5)` | Modal, BottomSheet, Toast |
| `glow-primary` | `0 0 0 1px #7C3AED, 0 0 24px rgba(124,58,237,.25)` | RadioCard selecionado "Recomendado", avatar em foco no Stepper |
| `glow-success` | `0 0 32px rgba(34,197,94,.45)` | ícone do SuccessState |

### 2.5 Z-index

`base 0 · sticky (headers de seção, tabs fixas) 10 · header 20 · bottom-nav 30 · player-overlay 40 · dropdown/popover 50 · sheet 60 · modal 70 · toast 80 · tooltip 90 · splash 100`.

### 2.6 Breakpoints

| Nome | min-width | Comportamento |
|---|---|---|
| (base) | 0 | mobile, alvo de desenho 375–430px |
| `sm` | 480 | grids de poster passam de 3 → 4 colunas |
| `md` | 768 | tablet: margem 24px; modais centralizados com largura 480; BottomSheet vira Modal |
| `lg` | 1024 | **bottom nav vira sidebar** (240px, ícone + rótulo); header perde a logo (logo vai para a sidebar) |
| `xl` | 1280 | conteúdo máx. 1200px centralizado; player 9:16 centralizado com painel de episódios ao lado |

Safe areas: header usa `padding-top: env(safe-area-inset-top)`; bottom nav usa `padding-bottom: env(safe-area-inset-bottom)`.

### 2.7 Bloco pronto — CSS variables (`src/styles/tokens.css`)

```css
:root {
  color-scheme: dark;

  /* cores (canais RGB para permitir /opacity no Tailwind) */
  --c-bg: 11 13 23;            /* #0B0D17 */
  --c-bg-elevated: 15 18 32;   /* #0F1220 */
  --c-surface: 21 24 39;       /* #151827 */
  --c-surface-2: 30 34 54;     /* #1E2236 */
  --c-surface-3: 39 44 68;     /* #272C44 */
  --c-border: 42 47 69;        /* #2A2F45 */
  --c-border-strong: 94 102 144; /* #5E6690 */

  --c-text-primary: 245 246 250;   /* #F5F6FA */
  --c-text-secondary: 180 184 204; /* #B4B8CC */
  --c-text-muted: 144 150 176;     /* #9096B0 */
  --c-text-on-primary: 255 255 255;

  --c-primary: 124 58 237;         /* #7C3AED */
  --c-primary-hover: 109 40 217;   /* #6D28D9 */
  --c-primary-pressed: 91 33 182;  /* #5B21B6 */
  --c-primary-text: 167 139 250;   /* #A78BFA */
  --c-primary-subtle: 46 31 94;    /* #2E1F5E */
  --c-primary-ring: 196 181 253;   /* #C4B5FD */

  --c-accent-pink: 244 63 94;        /* #F43F5E */
  --c-accent-pink-text: 251 113 133; /* #FB7185 */
  --c-accent-pink-strong: 225 29 72; /* #E11D48 */

  --c-success: 34 197 94;          /* #22C55E */
  --c-success-text: 74 222 128;    /* #4ADE80 */
  --c-success-subtle: 15 42 28;    /* #0F2A1C */
  --c-warning: 251 191 36;         /* #FBBF24 */
  --c-warning-subtle: 46 36 16;    /* #2E2410 */
  --c-danger: 225 29 72;           /* #E11D48 */
  --c-danger-text: 248 113 113;    /* #F87171 */
  --c-danger-subtle: 42 18 32;     /* #2A1220 */

  --overlay: rgba(5, 6, 12, 0.72);
  --scrim-cover: linear-gradient(180deg, transparent 40%, rgba(11, 13, 23, 0.92) 100%);
  --gradient-splash: radial-gradient(60% 50% at 50% 45%, #4c1d95 0%, #1a0b3d 55%, #0b0d17 100%);
  --gradient-success-glow: radial-gradient(50% 40% at 50% 0%, rgba(124, 58, 237, 0.35), transparent);

  /* raios */
  --radius-xs: 6px; --radius-sm: 8px; --radius-md: 12px;
  --radius-lg: 16px; --radius-xl: 20px; --radius-full: 9999px;

  /* elevação */
  --elev-1: 0 4px 12px rgba(0, 0, 0, 0.35);
  --elev-2: 0 12px 32px rgba(0, 0, 0, 0.5);
  --glow-primary: 0 0 0 1px rgb(124 58 237), 0 0 24px rgba(124, 58, 237, 0.25);
  --glow-success: 0 0 32px rgba(34, 197, 94, 0.45);

  /* motion */
  --dur-instant: 80ms; --dur-fast: 150ms; --dur-base: 220ms; --dur-slow: 320ms; --dur-xslow: 480ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-enter: cubic-bezier(0, 0, 0, 1);
  --ease-exit: cubic-bezier(0.3, 0, 1, 1);
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* layout */
  --header-h: 56px; --bottomnav-h: 64px; --sidebar-w: 240px; --gutter: 16px;

  /* z-index */
  --z-sticky: 10; --z-header: 20; --z-nav: 30; --z-player: 40; --z-popover: 50;
  --z-sheet: 60; --z-modal: 70; --z-toast: 80; --z-tooltip: 90; --z-splash: 100;
}

@media (min-width: 768px) { :root { --gutter: 24px; } }

@media (prefers-reduced-motion: reduce) {
  :root { --dur-fast: 0ms; --dur-base: 0ms; --dur-slow: 0ms; --dur-xslow: 0ms; }
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; scroll-behavior: auto !important; }
}

html { background: rgb(var(--c-bg)); color: rgb(var(--c-text-primary)); }
:focus-visible { outline: 2px solid rgb(var(--c-primary-ring)); outline-offset: 2px; }
```

### 2.8 Bloco pronto — `tailwind.config.ts` (`theme.extend`)

```ts
import type { Config } from "tailwindcss";

const c = (v: string) => `rgb(var(--c-${v}) / <alpha-value>)`;

export default {
  darkMode: "class", // tema único escuro; a classe "dark" fica fixa no <html>
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    screens: { sm: "480px", md: "768px", lg: "1024px", xl: "1280px" },
    extend: {
      colors: {
        bg: { DEFAULT: c("bg"), elevated: c("bg-elevated") },
        surface: { DEFAULT: c("surface"), 2: c("surface-2"), 3: c("surface-3") },
        border: { DEFAULT: c("border"), strong: c("border-strong") },
        fg: {
          DEFAULT: c("text-primary"),
          secondary: c("text-secondary"),
          muted: c("text-muted"),
          "on-primary": c("text-on-primary"),
        },
        primary: {
          DEFAULT: c("primary"), hover: c("primary-hover"), pressed: c("primary-pressed"),
          text: c("primary-text"), subtle: c("primary-subtle"), ring: c("primary-ring"),
        },
        pink: { DEFAULT: c("accent-pink"), text: c("accent-pink-text"), strong: c("accent-pink-strong") },
        success: { DEFAULT: c("success"), text: c("success-text"), subtle: c("success-subtle") },
        warning: { DEFAULT: c("warning"), subtle: c("warning-subtle") },
        danger: { DEFAULT: c("danger"), text: c("danger-text"), subtle: c("danger-subtle") },
        genre: {
          comedia: "#FB7185", drama: "#F9A8D4", ficcao: "#93C5FD",
          aventura: "#86EFAC", fantasia: "#C4B5FD", surreal: "#FDE68A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Montserrat", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        // [size, { lineHeight, letterSpacing, fontWeight }]
        display: ["2rem", { lineHeight: "2.5rem", letterSpacing: "-0.02em", fontWeight: "800" }],
        h1: ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "-0.015em", fontWeight: "800" }],
        h2: ["1.375rem", { lineHeight: "1.75rem", letterSpacing: "-0.01em", fontWeight: "700" }],
        h3: ["1.125rem", { lineHeight: "1.5rem", fontWeight: "700" }],
        h4: ["1rem", { lineHeight: "1.375rem", fontWeight: "700" }],
        "body-lg": ["1rem", { lineHeight: "1.5rem", fontWeight: "400" }],
        body: ["0.9375rem", { lineHeight: "1.375rem", fontWeight: "400" }],
        "body-sm": ["0.875rem", { lineHeight: "1.25rem", fontWeight: "400" }],
        caption: ["0.75rem", { lineHeight: "1rem", fontWeight: "500" }],
        label: ["0.875rem", { lineHeight: "1.25rem", fontWeight: "600" }],
        overline: ["0.75rem", { lineHeight: "1rem", letterSpacing: "0.06em", fontWeight: "700" }],
        button: ["1rem", { lineHeight: "1.25rem", fontWeight: "700" }],
      },
      borderRadius: {
        xs: "var(--radius-xs)", sm: "var(--radius-sm)", md: "var(--radius-md)",
        lg: "var(--radius-lg)", xl: "var(--radius-xl)",
      },
      boxShadow: {
        "elev-1": "var(--elev-1)", "elev-2": "var(--elev-2)",
        "glow-primary": "var(--glow-primary)", "glow-success": "var(--glow-success)",
      },
      backgroundImage: {
        "scrim-cover": "var(--scrim-cover)",
        splash: "var(--gradient-splash)",
        "success-glow": "var(--gradient-success-glow)",
        shimmer: "linear-gradient(110deg, transparent 30%, rgba(255,255,255,.06) 50%, transparent 70%)",
      },
      spacing: { header: "var(--header-h)", nav: "var(--bottomnav-h)", sidebar: "var(--sidebar-w)", gutter: "var(--gutter)" },
      zIndex: { sticky: "10", header: "20", nav: "30", player: "40", popover: "50", sheet: "60", modal: "70", toast: "80", tooltip: "90", splash: "100" },
      transitionDuration: { instant: "80ms", fast: "150ms", base: "220ms", slow: "320ms", xslow: "480ms" },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.2, 0, 0, 1)", enter: "cubic-bezier(0, 0, 0, 1)",
        exit: "cubic-bezier(0.3, 0, 1, 1)", spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      keyframes: {
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "sheet-up": { from: { transform: "translateY(100%)" }, to: { transform: "translateY(0)" } },
        "scale-in": { from: { opacity: "0", transform: "scale(.96)" }, to: { opacity: "1", transform: "scale(1)" } },
        "toast-in": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        "check-draw": { from: { strokeDashoffset: "48" }, to: { strokeDashoffset: "0" } },
        "splash-bar": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        "fade-in": "fade-in 220ms cubic-bezier(0,0,0,1)",
        "sheet-up": "sheet-up 320ms cubic-bezier(0,0,0,1)",
        "scale-in": "scale-in 220ms cubic-bezier(0,0,0,1)",
        "toast-in": "toast-in 220ms cubic-bezier(0,0,0,1)",
        "check-draw": "check-draw 480ms cubic-bezier(0.2,0,0,1) forwards",
      },
      aspectRatio: { poster: "2 / 3", vertical: "9 / 16", wide: "16 / 9", hero: "16 / 10", thumb: "4 / 3" },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
```

Mapeamento para shadcn/ui: definir as variáveis do shadcn (`--background`, `--card`, `--primary`, `--ring`, `--destructive`, `--muted`, `--input`, `--radius: 12px`) apontando para os tokens acima, para que componentes gerados pelo CLI já nasçam no tema TRAMA.

---

## 3. Tipografia

### 3.1 Famílias (Google Fonts via `next/font/google`)

| Papel | Fonte | Pesos | Por quê |
|---|---|---|---|
| `--font-display` (títulos, botões, logo-texto, preços) | **Montserrat** | 600, 700, 800 | Os títulos dos modelos ("Descobrir", "Pagamento aprovado!", "Comece a criar") são geométricos, com "a" de dois andares e "ç" largo — bate com Montserrat ExtraBold. |
| `--font-sans` (corpo, inputs, metadados) | **Inter** | 400, 500, 600 | Descrições e campos ("Informe o e-mail…", "124,5 mil visualizações") usam sans neutra de alta legibilidade. Números tabulares (`font-variant-numeric: tabular-nums`) em preços, contadores, tempos. |

Alternativa equivalente aceita: Plus Jakarta Sans para display (se o time preferir algo menos largo). Ambas com `display: swap`, subset `latin` + `latin-ext`.

A palavra **TRAMA** do logo **não** é fonte: é SVG (ver §8).

### 3.2 Escala

| Token | Família | Tamanho / line-height | Peso | Uso (referência) |
|---|---|---|---|---|
| `display` | Montserrat | 32 / 40 | 800 | Onboarding "Sua próxima novela começa aqui.", SuccessState, título de paywall (02, 07, 09) |
| `h1` | Montserrat | 28 / 36 | 800 | Título de página raiz: "Descobrir", "Minha lista", "Comece a criar" (05, 12, 14) |
| `h2` | Montserrat | 22 / 28 | 700 | Título de tela com back: "Notificações", "Pagamento", "Nova novela"; título de seção grande ("Continuar assistindo") (04, 06, 08) |
| `h3` | Montserrat | 18 / 24 | 700 | Título de card/novela, seção de formulário ("Como deseja pagar?", "Resumo do pedido") |
| `h4` | Montserrat | 16 / 22 | 700 | Título em linha (EpisodeRow "A feira abriu", NotificationItem), rótulo de RadioCard |
| `body-lg` | Inter | 16 / 24 | 400 | texto de input, mensagens de chat, subtítulo de onboarding |
| `body` | Inter | 15 / 22 | 400 | descrições, sinopse, linhas de settings (peso 500) |
| `body-sm` | Inter | 14 / 20 | 400 | metadados ("Humor • 32 episódios"), helper text |
| `caption` | Inter | 12 / 16 | 500 | timestamps, contador 229/500, duração 3:42, rótulo da bottom nav |
| `label` | Inter | 14 / 20 | 600 | rótulo acima de input ("E-mail", "Título da novela") |
| `overline` | Inter | 12 / 16, +6% tracking, MAIÚSCULAS | 700 | cabeçalho de grupo de settings ("CONTA", "PRIVACIDADE"), badge "RECOMENDADO" |
| `button` | Montserrat | 16 / 20 | 700 | botões md/lg; botão sm usa 14/20 |

Regras: máximo 3 pesos por tela; títulos `text-fg`; corpo `text-fg-secondary`; meta `text-fg-muted`. Truncamento: títulos de card 1 linha (`line-clamp-1`), descrições 2 linhas. Desktop (≥ lg): `display` 40/48 e `h1` 32/40.

---

## 4. Inventário de componentes

Convenções gerais (valem para todos):
- **Estados**: `default`, `hover` (só pointer fino), `focus-visible` (anel `primary-ring` 2px + offset 2px), `active/pressed`, `disabled` (opacidade 40%, `cursor-not-allowed`, sem hover), `loading`, `error`.
- Todos aceitam `className` e `asChild` (Radix Slot) quando fizer sentido.
- Alvos de toque ≥ 44×44px (área clicável pode ser maior que o visual via padding/pseudo-elemento).
- Base Radix/shadcn indicada entre parênteses.

### 4.1 Ações

**Button** (shadcn Button)
- Variantes: `primary` (fundo `primary`, texto branco — "Começar", "Criar novela"), `secondary` (contorno `border-strong` 1px, fundo transparente, texto `fg` — "Cancelar", "Salvar rascunho", "Ver minhas compras"), `tertiary/ghost` (só texto `fg-secondary` — "Já tenho conta", "Agora não", "Voltar para o login"), `outline-primary` (contorno e texto `primary-text` — "Alterar capa"), `danger-outline` (contorno `border`, texto `danger-text` + ícone — "Sair da conta"), `danger` (fundo `danger`, para confirmação destrutiva).
- Tamanhos: `lg` 52px (CTA de tela, padrão dos modelos), `md` 44px, `sm` 36px (só em headers/linhas, área de toque estendida a 44).
- Props: `variant`, `size`, `leftIcon`, `rightIcon` (ex.: "Continuar →"), `fullWidth`, `loading`, `disabled`, `type`.
- Raio 12; padding horizontal 20 (lg) / 16 (md) / 12 (sm); gap ícone-texto 8; ícone 20px.
- Estados: hover → `primary-hover`; pressed → `primary-pressed` + `scale(.98)`; loading → spinner 20px no lugar do ícone esquerdo, texto mantido, `aria-busy`, clique bloqueado; disabled → 40%.

**IconButton**
- Variantes: `ghost` (header: busca, sino, voltar, "…"), `filled` (círculo `primary` — play da lista 40px, enviar do chat 48px), `overlay` (círculo `rgba(0,0,0,.55)` sobre imagem — fechar modal, câmera do avatar/capa), `subtle` (`surface-2`).
- Tamanhos visuais 32/40/48, área mínima 44. Ícone 20/24.
- Props: `icon`, `aria-label` **obrigatório**, `badge?: boolean | number` (ponto `accent-pink` 8px com borda 2px `bg` — sino), `variant`, `size`.

**FAB/Link** — não há FAB nos modelos; "Publicar" fica na bottom nav do Studio. Links de texto inline usam `primary-text`, sublinhado no hover/focus ("Marcar todas como lidas").

### 4.2 Formulário (React Hook Form + Zod; todos com `label`, `hint`, `error`)

**Field** (wrapper): `label` (estilo `label`, 8px acima), `optional` (sufixo "(opcional)" em `fg-muted`), `hint`, `error` (texto `danger-text` caption + ícone `AlertCircle`, `aria-describedby`), `counter`.

**Input**
- Altura 52 (padrão modelos 03/15), raio 12, fundo `surface`, borda 1px `border-strong`, texto `body-lg`, placeholder `fg-muted`.
- Props: `leftIcon` (ex.: Mail — com divisória vertical `border` como em 03), `rightSlot` (mostrar senha, limpar), `prefix` (ex.: "@" no nome de usuário), `type`, `inputMode`, `autoComplete`.
- Estados: focus → borda `primary` + anel 3px `primary/25%`; erro → borda `danger-text` + mensagem; disabled → fundo `surface-2`, texto `fg-muted`; readonly → sem borda forte.
- Validação: ao sair do campo (blur); erro some assim que o valor fica válido.

**Textarea com contador**
- Min 3 linhas (96px), auto-resize até 8 linhas; contador `caption fg-muted` canto inferior direito (dentro, como 10/15, ou abaixo à direita, como 14 — **decisão: dentro do campo, canto inferior direito**).
- Props: `maxLength` (160/500), `showCounter`, `rows`.
- Contador fica `warning` a ≥ 90% e `danger-text` ao atingir o limite; `aria-live="polite"` anunciando só a cada 10 caracteres restantes.

**Select** (Radix Select; no mobile < md abre como BottomSheet)
- Mesmo visual do Input + `ChevronDown` 20px à direita. Lista: `surface-2`, `elev-1`, item 44px, selecionado com `Check` `primary-text`.
- Props: `options[{value,label,icon?}]`, `placeholder`, `searchable?` (idioma).

**Toggle / Switch** (Radix Switch)
- 52×32, trilho off `surface-3`, on `primary`; polegar branco 24px. Usado em "Produzida com IA" (15).
- Padrão `ToggleRow`: ícone (Sparkles `primary-text`) + título `h4` + descrição `body-sm fg-secondary` + switch à direita; a linha inteira é o rótulo clicável.

**Radio** (Radix RadioGroup) — círculo 22px, borda 2px `border-strong`; selecionado: borda `primary` + ponto interno `primary` 10px. Linha com texto `body-lg`, altura ≥ 44 (lista de motivos de denúncia, 10).

**RadioCard** — card selecionável (paywall 07, pagamento 08)
- Card `surface`, borda `border`, raio 12, padding 16, radio à esquerda, conteúdo: `title` (h4, pode conter preço em `font-display`), `description` (body-sm `fg-secondary`), `icon` opcional (Pix, cartão), `badge` opcional flutuando sobre a borda superior ("RECOMENDADO", Badge `recommended`).
- Selecionado: borda 1.5px `primary`, fundo `primary-subtle/40%`, `glow-primary` só quando `recommended`.
- Props: `value`, `title`, `description`, `price?`, `icon?`, `badge?`, `disabled?`.
- Teclado: setas navegam no grupo (Radix).

**Checkbox** (Radix Checkbox) — 20px, raio 6, borda `border-strong`; marcado: fundo `primary` + check branco. Usado em aceite de termos e filtros multi-seleção (derivado).

**SearchBar**
- Input 48px, raio 12, ícone `Search` à esquerda, placeholder "Buscar novelas, personagens ou criadores", botão limpar (X) quando há texto, `enterKeyHint="search"`. Debounce 300ms.
- Variante `trigger` (só visual, navega para `/busca` (rota do 02) — usada no ícone do header).
- Estados: loading → spinner substitui o ícone; vazio → mostra "Buscas recentes" + "Em alta na busca".

**UploadDropzone / CoverPicker**
- `CoverPicker`: preview na proporção alvo (`poster 2:3` para capa de novela, `wide` para capa de canal, círculo para avatar), botão "Alterar capa" (`outline-primary`) ou IconButton câmera `overlay` sobre a imagem (14). Vazio: área tracejada `border-strong` 2px, ícone `ImagePlus`, "Adicionar capa", formatos e tamanho em caption.
- `UploadDropzone` (vídeo do episódio): área tracejada, arrastar/soltar no desktop, toque abre seletor; estados `idle`, `dragover` (borda `primary`, fundo `primary-subtle/30%`), `uploading` (ProgressBar + % + cancelar), `processing` (spinner + "Processando vídeo…"), `done` (thumbnail + duração + trocar), `error` (mensagem + "Tentar de novo").
- Props: `accept`, `maxSizeMB`, `aspect`, `value`, `onChange`, `onUploadProgress`.

### 4.3 Navegação e estrutura

**AppHeader**
- Altura 56 + safe-area, fundo `bg-elevated`, borda inferior `border`, sticky `z-header`.
- Variante `viewer-root`: Logo à esquerda (altura 24) · direita: **busca, depois sino** (ordem fixa, ver §6). Em Descobrir a busca do header some (a SearchBar já está na página).
- Variante `viewer-sub` (telas internas): mesma barra do logo **+ linha de título** abaixo: IconButton voltar + título `h2` + ação opcional à direita (texto "Marcar todas como lidas", ícone cadeado, "…"). Ver decisão §6.2.
- Variante `focus` (fluxos de foco: onboarding, auth, esqueceu senha, sucesso de pagamento, chat): voltar à esquerda, Logo centralizado, sem busca/sino.
- Variante `studio`: Logo Studio (`TRAMA | Studio`) à esquerda · sino + Avatar 36px à direita. Linha de título igual a `viewer-sub` (voltar + `h2` + ação, ex.: botão `secondary sm` "Rascunho").
- Props: `variant`, `title?`, `onBack?`, `actions?`, `showSearch?`, `unreadCount?`.

**BottomNav**
- Altura 64 + safe-area, fundo `bg-elevated`, borda superior `border`, `z-nav`. Itens iguais (flex-1), ícone 24 + rótulo `caption` (12/16, peso 500).
- Ativo: ícone **preenchido** (fill `primary-text`), rótulo `primary-text` peso 600, indicador barra 3px × 32px raio full `primary` **abaixo do rótulo** (como em 04/12/15). Inativo: ícone outline `fg-secondary`, rótulo `fg-secondary`.
- `viewer`: Início (`House`) · Descobrir (`Compass`) · Seguindo (`Heart`) · Perfil (`User`).
- `studio`: Studio (`Clapperboard`) · Novelas (`Layers` — ver §6.1) · Publicar (`SquarePlus`) · Analytics (`ChartNoAxesColumn`) · Ganhos (`Coins`).
- Badge opcional por item (ponto rosa). `aria-current="page"` no ativo. Some na tela do Player (fullscreen) e nos fluxos de foco.
- ≥ lg: vira **SideNav** (240px, fundo `bg-elevated`, borda direita): Logo no topo, itens 48px com ícone + rótulo, ativo com fundo `primary-subtle` e texto `primary-text`; abaixo, atalho "Ir para o Studio"/"Voltar ao app".

**Tabs**
- `underline` (07 "Episódios/Sobre/Relacionados", 16 "Episódios/Detalhes/Monetização"): abas de largura igual, texto `h4`-peso 600 `fg-muted`, ativa `fg` (espectador) / `primary-text` (Studio) — **decisão: ativa sempre `primary-text`**; indicador 3px `primary` raio full sob o texto, animado (translateX `dur-base`). Linha `border` de base em toda a largura. Sticky abaixo do header quando a página rola.
- `segmented` (06 "Todas/Novelas/Interações"): contêiner `surface` borda `border` raio 12 altura 44; segmento ativo fundo `primary` texto branco raio 10; inativos `fg-secondary`, separados por divisória `border`.
- Props: `items[{value,label,count?}]`, `value`, `onValueChange`, `variant`. Base Radix Tabs (setas navegam).

**Chip / FilterChips**
- Chip pill altura 40 (mín. 36 visual + área 44), padding 20, `body` peso 600.
- Variantes: `filter` inativo = contorno `border-strong` texto `fg`; ativo = fundo `primary` texto branco sem borda (05 "Todos"). `tag` (só leitura, `surface-2`, caption).
- `FilterChips`: linha com scroll horizontal (sem barra visível, `scroll-snap`), margem lateral 16, gap 8; seleção única por padrão (`multiple?`). `role="radiogroup"` ou `listbox`.

**Stepper** (14 "Etapa 1 de 3")
- Rótulo "Etapa X de N" (`label`) acima; nós circulares 44px: concluído = fundo `primary` + check; atual = fundo `primary` + ícone da etapa + `glow-primary`; futuro = fundo `surface` borda `border-strong` ícone `fg-muted`. Conectores 3px: preenchidos em `primary` até o nó atual (meio conector na etapa atual, como no modelo). Rótulos sob os nós (`body-sm`, atual `fg` peso 600, demais `fg-muted`).
- Props: `steps[{id,label,icon}]`, `current`, `completed[]`. `aria-current="step"`.

**Pagination dots** (onboarding, hero) — pontos 8px, ativo `primary` (pode alongar para 20px), inativos `surface-3`. Clicáveis com área 44 (`aria-label="Slide 2 de 3"`).

**Logo** — ver §6.3 e §8. Props: `variant: "full" | "studio" | "mark"`, `size: sm(20) | md(24) | lg(40) | xl(64 — splash)`.

### 4.4 Conteúdo

**Badge / StatusBadge** — pill, altura 24 (sm) / 28 (md), padding 10, `caption`/`body-sm` peso 600, ícone 14 opcional.
| Variante | Visual | Uso |
|---|---|---|
| `published` "Publicada" | fundo `success-subtle`, borda `success`, texto `success-text`, ícone Play | 16 |
| `paid` "Pago" | idem, ícone CircleCheck | 09 |
| `scheduled` "Agendado" | fundo `primary-subtle`, borda `primary`, texto `primary-text`, ícone CalendarDays | 16 |
| `draft` "Rascunho" | transparente, borda `border-strong`, texto `fg-secondary`, ícone Pencil | 16 |
| `recommended` "RECOMENDADO" | fundo `accent-pink-strong`, texto branco, `overline` | 07 |
| `ongoing` "Série em andamento" | fundo `primary` (sólido), texto branco | 07 |
| `finished` "Série completa" | fundo `surface-2`, texto `fg-secondary` | derivado |
| `outline-primary` ("Temporada completa") | borda `primary-text`, texto `primary-text` | 09 |
| `genre` ("Humor") | só texto colorido por gênero (§2.1), sem fundo | 05 |
| `ai` "Produzida com IA" (texto único — ver `AiBadge` §4.7) | fundo `surface-2`, ícone Sparkles `primary-text` | derivado (flag obrigatória) |
| `duration` "3:42" | fundo `rgba(0,0,0,.7)`, raio 6, caption tabular, sobre thumbnail canto inf. dir. | 10, 16 |
| `count` (numérico) | círculo `accent-pink` 18px, caption branco | derivado |
| `processing`/`error` | `warning-subtle`/`warning`; `danger-subtle`/`danger-text` | derivado (Studio) |

**Avatar** (Radix Avatar)
- Tamanhos 24/32/36/40/48/64/96/128. Fallback: iniciais em `surface-3` + `primary-text`.
- `ring` opcional (anel 2px `primary` — avatar do criador, 14/15/16). `verified`: selo `BadgeCheck` preenchido `primary` com miolo branco, ao lado do nome (11), não sobre a foto. `editable`: IconButton câmera `filled` no canto inf. dir.
- `AvatarName`: avatar + nome `h4` + selo verificado + subtítulo ("Criador").

**NovelaCard** — props comuns: `novela {id, titulo, capaUrl, genero, totalEpisodios, sinopse?, criador?, progresso?}`, `href`, `onPlay?`, `loading?`.
| Variante | Layout | Referência |
|---|---|---|
| `hero` | carrossel full-width, aspecto 16:10, raio 16, imagem + `scrim-cover`, sobre ela título `h2`, meta (gênero • eps), botões "Assistir" (primary md) e "+ Minha lista" (IconButton overlay). Paginação por pontos abaixo. Autoplay 6s, pausa em hover/foco/reduced-motion. | 04 |
| `list` (horizontal) | card `surface` raio 16, altura ~112: imagem à esquerda 45% (aspecto ~16:10, sem raio interno à esquerda) · título `h3` 1 linha · descrição `body-sm` 2 linhas · meta "Humor • 32 episódios" · IconButton play `filled` 40 à direita. | 05 |
| `poster` (vertical) | aspecto 2:3, raio 12, título e meta sobre `scrim-cover` na base; 3 colunas no mobile em carrossel ("Em alta na TRAMA"). Opcional `rank` (número grande) e badge de bloqueio. | 04 |
| `continue` | aspecto 16:9, raio 12, ProgressBar 4px sobre a base da imagem + IconButton play overlay 32 à direita; abaixo título `h4` e "Ep. 04 • faltam 2 min" `caption`. | 04 |
| `compact` (resumo) | thumbnail 4:3 raio 12 + título `h3` + meta + slot extra (preço, badges). Usado em Pagamento, Pagamento aprovado, Denunciar. | 08, 09, 10 |

Estados: hover (pointer) → imagem `scale(1.03)` `dur-slow`; focus → anel no card inteiro (o card é um único link; botões internos param a propagação); loading → Skeleton com mesma geometria; imagem com erro → fundo `surface-2` + ícone `Film`.

**EpisodeRow**
- `viewer`: card `surface` raio 12 padding 12; thumbnail 16:9 (largura ~40%) com Badge duração; "Episódio 04" `caption fg-muted`, título `h4`, "3 min" `caption`. Direita: estado — `locked` (ícone `Lock` preenchido `primary-text`), `playing` (equalizador animado `primary`), `watched` (check `fg-muted` + progress cheio), `new` (Badge "Novo"). Linha inteira clicável; se bloqueada abre o Paywall.
- `studio`: + drag handle (`GripVertical` 6 pontos, `fg-muted`, área 44) à esquerda; meta "Ep. 01", título `h4`, linha de stats ("▶ 124,5 mil visualizações" ou "📅 Agendado para 02 de fev, 19:00" ou "—"); StatusBadge à direita; IconButton `MoreVertical` (menu: Editar, Agendar, Despublicar, Excluir). Reordenação com dnd-kit, alternativa por teclado (Espaço pega, setas movem, Espaço solta, anúncio `aria-live`).
- Props: `episode`, `variant`, `status`, `onClick`, `onMenu`, `dragHandleProps`.

**CategoryTile** — raio 16, aspecto ~2.2:1, gradiente do gênero (§2.1) + arte do personagem recortada à direita, título `h1`/Montserrat 800 branco à esquerda com sombra de texto sutil. Grid 2 colunas gap 12. Props: `genero`, `label`, `imageUrl`, `href`.

**NotificationItem** (06)
- Card `surface` raio 12 padding 8 (imagem sangrando à esquerda, largura ~40%, raio 8) · ícone do tipo 24 `primary-text` (Play = novo episódio, MessageCircle = resposta, Clapperboard = trailer, UserPlus = novo seguidor, Bell = lembrete, CreditCard = compra) · título `h4` (trechos em negrito para nomes) · corpo `body-sm` · tempo `caption fg-muted` ("Hoje, 14:32").
- Não lida: ponto 10px `primary` à direita + título peso 700; lida: sem ponto, título peso 600.
- Variante `actor`: avatar circular 64 com anel `primary` no lugar da imagem (seguidor).
- Agrupamento: `SectionHeader` "Hoje" / "Ontem" / "Esta semana" / "Anteriores" (`h3`).
- Props: `type`, `title`, `body?`, `imageUrl?`, `actor?`, `createdAt`, `read`, `href`. Swipe para marcar como lida (opcional, com alternativa no menu).

**ChatBubble** (11)
- `sent`: alinhada à direita, fundo `primary`, texto branco `body-lg`, raio 20 com canto inferior direito 6 (rabicho), máx. 80% da largura; hora `caption` branco/80% + check de leitura (`Check` enviado, `CheckCheck` lido).
- `received`: à esquerda com Avatar 40 (mostrado só na primeira de um bloco consecutivo), fundo `surface-2`, texto `fg`, canto inferior esquerdo 6.
- `attachment-video`: card `surface` borda `border` raio 16, thumbnail 16:9 com play overlay 56 central, rodapé com ícone Clapperboard + "Ep. 09 • Teaser" `body` + duração "00:15" tabular; hora abaixo, alinhada à direita.
- Estados: `sending` (opacidade 70% + relógio), `failed` (ícone `AlertCircle danger-text` + "Toque para reenviar").
- `DateDivider` "Hoje": linha `border` + texto `body-sm fg-secondary` centralizado.
- `ChatComposer`: barra fixa base, IconButton anexo (`Paperclip`) | divisória | input pill `surface-2` "Digite uma mensagem…" | IconButton `filled` 48 enviar (`SendHorizontal`), desabilitado quando vazio.

**SettingsList / SettingsRow** (13)
- `SettingsGroup`: cabeçalho `overline fg-muted` ("CONTA") 24px acima, card `surface` borda `border` raio 16; linhas separadas por divisória `border` com recuo à esquerda (começa no texto, não no ícone).
- `SettingsRow` 56px: ícone 24 `primary-text` · rótulo `body` peso 500 · `value?` à direita `fg-muted` ("Português") · trailing: `ChevronRight` | Switch | Badge. Variante `danger` (ícone e texto `danger-text`).
- Botão isolado "Sair da conta" = Button `danger-outline` lg full.

**ProgressBar**
- Trilho `surface-3` (ou `rgba(255,255,255,.2)` sobre imagem), preenchimento `primary` (gradiente `#7C3AED→#A78BFA` permitido só no splash). Alturas 3 (thumb), 4 (continue/upload), 6 (splash). Raio full. `role="progressbar"` com `aria-valuenow`. Variante `indeterminate` (barra deslizante).

**PriceSummary** (08)
- Card `surface` raio 16 padding 16: título `h3` "Resumo do pedido"; linhas label/valor (`body fg-secondary` / `body fg`) — Subtotal, Desconto (`success-text`, "−R$ 2,00"), Taxa; divisória; **Total** `h3` / valor `font-display 22/28 800`. Valores com `Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'})` e `tabular-nums`.
- Props: `items[{label,value,tone?}]`, `total`.
- Acompanha `SecureNote`: ícone `Lock primary-text` + "Pagamento seguro" `body-sm fg-secondary` centralizado.

**InfoCallout** (derivado de 10 e 15): ícone + texto `body-sm`. Variantes `neutral` (ícone ShieldCheck `primary-text`, sem caixa — "Sua denúncia será analisada…"), `danger` (caixa `danger-subtle` borda `accent-pink/50%` raio 12, ícone ShieldCheck `accent-pink` — "Declaração de direitos"), `warning`, `info`.

**VideoPlayer controls** (derivado; player vertical 9:16)
- Camada sobre o vídeo, some após 3s sem interação (reaparece com toque). Topo: voltar, título da novela + "Ep. 04", menu "…" (Denunciar, Qualidade, Legendas). Centro: play/pause 64 `overlay`; toque duplo esquerda/direita = −/+10s com feedback ondulado. Lateral direita (estilo feed): coluna de ações Curtir (Heart + contagem), Comentários, Minha lista (Bookmark), Compartilhar — IconButton 48 overlay + caption.
- Base: barra de busca (ProgressBar interativa 4px → 6px ao arrastar, thumb 14px `primary`, tooltip de tempo), tempo atual/total `caption tabular`, botões Legendas (`Captions`), Velocidade (1x), Tela cheia; "Próximo episódio" (Button primary sm) nos últimos 10s com contagem regressiva circular.
- Estados: `buffering` (spinner 40 central), `error` (mensagem + "Tentar de novo"), `locked` (próximo episódio bloqueado → abre Paywall ao fim), `ended` (card do próximo episódio).
- Teclado (desktop): Espaço/K play, ←/→ 10s, F tela cheia, C legendas, M mudo. Respeita `prefers-reduced-motion` no autoplay do próximo.

### 4.5 Feedback e overlays

**Modal** (Radix Dialog) — `surface` (com imagem de topo opcional), borda `border`, raio 20, `elev-2`, scrim `overlay`. Mobile: largura `calc(100% - 32px)`, máx. 420; desktop 480. Fechar: IconButton `overlay` 40 no canto sup. dir. (07). Foco preso, Esc fecha, foco retorna ao gatilho.
- Variante **PaywallModal** (07): imagem de capa no topo (aspecto ~16:9) com `scrim-cover` e ícone de cadeado em chip `primary` sup. esq.; título `display` (centralizado, 2 linhas); subtítulo `body fg-secondary`; RadioGroup de RadioCards; CTA primary lg com ícone Lock ("Desbloquear temporada" — texto muda conforme a opção); `tertiary` "Agora não".
- Variante `confirm` (ações destrutivas): título `h3`, corpo, botões "Cancelar" (secondary) + ação nomeada (`danger`, ex.: "Excluir episódio").

**BottomSheet** (Vaul ou Radix Dialog posicionado) — mobile < md: ancorado na base, raio 20 só em cima, alça 36×4 `surface-3`, arrastar para fechar, máx. 90vh com rolagem interna. ≥ md vira Modal. Usos: Select mobile, menu de ações do episódio, compartilhar, comentários, filtros.

**Toast** (Sonner) — topo no mobile (abaixo do header), canto inf. dir. no desktop; `surface-2`, borda `border`, raio 12, `elev-2`, ícone por tipo (`success` CircleCheck `success`, `error` AlertCircle `danger-text`, `info` Info `primary-text`), ação opcional ("Desfazer"). Duração 4s (erro 6s; com ação 6s). `role="status"`/`alert`. Máx. 3 empilhados.

**Skeleton** (04) — blocos `surface-2` com borda `border` quando representam cards; linhas de texto `surface-3` raio full alturas 12/16; shimmer diagonal (`bg-shimmer` + `animate-shimmer`). Composições prontas: `NovelaCardSkeleton` (cada variante), `EpisodeRowSkeleton`, `NotificationSkeleton`, `ChatSkeleton`, `ProfileSkeleton`. `aria-busy="true"` no contêiner + texto oculto "Carregando…". O spinner "Carregando…" no topo de 04 vira `PullToRefresh` indicator (aparece só ao puxar ou no primeiro carregamento > 1s).

**Spinner** — anel 2.5px `primary` com trilho `surface-3`, tamanhos 16/20/24/40.

**EmptyState** (12) — ilustração 3D (proporção ~4:3, largura até 100% sangrando nas bordas como no modelo, ou 200px na variante `compact`); título `h2`/`display` centralizado; descrição `body-lg fg-secondary` máx. 2 linhas; CTA primary lg com ícone ("Explorar novelas"); CTA secundário opcional. Variantes: `illustrated` (tela inteira), `compact` (dentro de aba/lista — ícone lucide 48 em círculo `surface-2`), `search-zero` ("Nada encontrado para 'x'" + "Limpar filtros").

**SuccessState** (09) — fundo `success-glow` no topo; ícone CircleCheck 96 em anel `success` 4px com `glow-success` e animação `check-draw`; título `display`; descrição `body-lg` com termo em negrito; slot para NovelaCard `compact` + Badges; CTA primary ("Continuar assistindo") + secondary ("Ver minhas compras"). `role="status"` anunciando o título.

**ErrorState** — ícone `CloudOff`/`AlertTriangle` 48 em círculo `danger-subtle`; título "Algo não carregou"; texto que não culpa o usuário + Button secondary "Tentar de novo" (dispara refetch). Variante inline (dentro de seção, 1 linha + link "Tentar de novo").

**OfflineBanner** — faixa fixa sob o header, `warning-subtle`, ícone `WifiOff` `warning`, "Você está offline. Mostrando conteúdo salvo." Some ao reconectar com Toast "Conexão restabelecida".

**SectionHeader** — título `h2` (ou `h3`) à esquerda + link "Ver tudo" `primary-text` à direita (≥44px de área).

**Splash** (01) — `gradient-splash` + arte de filme decorativa (SVG/PNG, `aria-hidden`), Logo `xl` central, slogan `body-lg` 85% branco, ProgressBar 6px largura 64% a 75% da altura. Na PWA: tela de abertura nativa = cor `#0B0D17` + ícone; o splash animado roda no máx. 1.2s e só no primeiro carregamento da sessão.

### 4.6 Componentes de domínio usados pelos planos 03/04/05 *(revisão cruzada)*

Nomes canônicos para componentes compostos que os planos de tela especificam e que não estavam no inventário. Ficam em `src/components/trama/` (ou `features/*/components` quando usados por uma só feature). Sinônimos dos planos foram renomeados para os nomes do §4.1–4.5 (tabela completa em 06 §2).

| Grupo | Componentes | Especificação resumida |
|---|---|---|
| Auth/onboarding | `SocialAuthButton` (google/apple), `PasswordStrength`, `DateField`, `LineIllustration`, `CountdownButton`, `OnboardingCarousel`, `LegalSheet` | variantes do `Button`/`Input`; ilustração de linha `primary` 2px; `LegalSheet` = `BottomSheet` com HTML do documento e versão |
| Vitrine | `Shelf` (carrossel com snap), `PosterGrid`, `RankNumber`, `CategoryHero`, `EpisodeCard`, `EpisodeFeedCard`, `NovelaHeader`, `OfferBanner` | `Shelf` = `SectionHeader` + scroll-snap; `RankNumber` Montserrat 800 64px com contorno |
| Pessoas | `VerifiedBadge`, `RoleBadge`, `CreatorRow`, `CreatorCard`, `CharacterAvatar`, `CharacterRow`, `CharacterHero`, `ProfileBanner`, `StatRow`, `LinkList`, `Gallery` + `Lightbox`, `StudioPromoCard` | `VerifiedBadge` = selo do `Avatar verified` isolado |
| Ações | `FollowButton`, `SaveButton`, `LikeButton`, `IconAction`, `ExpandableText`, `HighlightText`, `SelectSheet`, `SelectableGrid`, `StickyActionBar`, `SwipeToDelete`/`SwipeActions`, `MenuList`/`MenuItem` | estados otimistas; `StickyActionBar` fixa na base com `safe-area` |
| Player | `VerticalPlayer`, `PlayerFeed`, `PlayerTopBar`, `ActionRail`, `DoubleTapHeart`, `Scrubber`, `EpisodeGridSheet`, `UpNextCard`, `LockedSlide`, `PlayerSettingsSheet`, `CaptionsOverlay`, `OpeningRatingStamp` | compõem o `VideoPlayer` do §4.4; `OpeningRatingStamp` = `RatingBadge` + descritores + `AiBadge` nos 5 s iniciais |
| Comentários/chat | `CommentItem`, `CommentThread`, `CommentComposer`, `PinnedLabel`, `EmojiPicker`, `ConversationRow`, `ChatHeader`, `ReadReceipt`, `TypingIndicator`, `AttachSheet`, `ConversationPicker`, `NovelaAttachmentCard`, `ImageAttachment` | estendem `ChatBubble`/`ChatComposer`/`DateDivider` do §4.4 |
| Pagamento | `PixCharge` (= `QRCode` + `CopyField` + `CountdownTimer` + `StepList` + `StatusPulse`), `PendingPixBanner`, `CardField` (wrapper PSP), `SavedCardRow`, `CardBrandIcon`, `CouponField`, `PurchaseRow`, `PremiumHero`, `BenefitList`, `ShareTargetButton`, `ReportTargetCard`, `ReportForm` | `PixCharge` exibe valor, recebedor, QR dinâmico, copia-e-cola, contagem e logo oficial (§8) |
| Configurações | `DualToggleRow` (push/e-mail), `ImageCropper`, `OtpInput`, `DeviceRow` | estendem `SettingsRow`/`ToggleRow` |
| Studio — formulários | `HandleField`, `MaskedInput`, `CurrencyInput` (centavos), `NumberStepper`, `TagInput`, `DateTimePicker`/`DateRangePicker`/`MonthPicker`, `SortableList` + `DragHandle` | ver 05 §11 (libs) |
| Studio — mídia/status | `UploadProgress`, `UploadManager`, `ResumeUploadBanner`, `ThumbnailPicker`, `SubtitleList`, `StatusTimeline` | `StatusTimeline` também usado em SOC-40/43/46 |
| Studio — dados | `KpiCard`, `KpiTabs`, `Sparkline`, `LineChart`, `AreaChart`, `BarChart`, `FunnelChart`, `DataTable`, `BalanceCard`, `TransactionRow`, `LedgerRow`, `MoneyText`, `NovelaListItem`, `CharacterCard`, `SeasonRow` | Recharts com tabela alternativa acessível |

### 4.7 Componentes de conformidade legal *(revisão cruzada — P0, estudo legal §11)*

**RatingBadge** — selo oficial de classificação indicativa. Faixas `L`, `6`, `10`, `12`, `14`, `16`, `18`; quadrado raio 4, número/letra Montserrat 800 branco (preto no 12), **cores do Guia Prático de Classificação Indicativa vigente** (L verde, 10 azul, 12 amarelo, 14 laranja, 16 vermelho, 18 preto; **6 conforme manual ClassInd atualizado — validar com jurídico**, não inventar). Tamanhos 16 (card), 24 (página), 40 (AgeGate). Props `rating`, `descriptors?` (lista em `caption` ao lado), `showLabel` ("Não recomendado para menores de 14 anos"). `aria-label` sempre por extenso. Não usar as cores do selo em nenhum outro componente.

**AiBadge** — = `Badge` variante `ai`, texto único **"Produzida com IA"** (substitui "Feito com IA"). Variantes `pill` (página, player, compartilhamento) e `icon` (cards: `Sparkles` 12px com `aria-label`). Espaço reservado para link "Como foi feita" (C2PA, pós-MVP).

**CookieBanner** — painel não modal (ESP-22): mobile acima da `BottomNav`, desktop card 420px canto inf. esq.; 3 botões **mesma variante e tamanho** (`secondary`): "Rejeitar opcionais", "Personalizar", "Aceitar todos". Painel de preferências = `BottomSheet` com `ToggleRow`s. `role="region"` + `aria-label`.

**ConsentCheckbox** — `Checkbox` com texto longo e links, **nunca pré-marcado**, `required` opcional, registra `version` do documento; variante `sensitive` (biometria, declarações sob penas da lei) com borda `warning`.

**AgeGate** — `BottomSheet`/`Modal` (ESP-24) com `RatingBadge` 40 + descritores + mensagem por variante (`blocked`, `login_required`, `assurance_required`, `warn`).

**AgeAssuranceFlow** — contêiner plugável do provedor de aferição de idade (iframe/redirect) precedido de tela de consentimento específico; emite `onResult(status)`.

**ProtocolCard** — card com número de protocolo (fonte tabular, botão copiar), prazo estimado e status; usado em denúncias, SAC, reembolso, contranotificação e contestação.

**SellerInfo** — linha "Vendido por {razão social} · CNPJ {cnpj}" + link `/sobre`; obrigatório no checkout (SOC-15) e no recibo.

---

## 5. Padrões de estado, motion e acessibilidade

### 5.1 Estados de dados (obrigatório em toda tela)

| Estado | Regra | Componente |
|---|---|---|
| Loading < 300ms | não mostrar nada (evita flash) | — |
| Loading 300ms–1s | conteúdo antigo + spinner inline/botão `loading` | Spinner, Button loading |
| Loading > 1s / primeiro carregamento | Skeleton com a geometria final (sem pulo de layout) | Skeleton* |
| Vazio (sem dados) | EmptyState com CTA que resolve o vazio | EmptyState |
| Vazio (filtro/busca) | EmptyState `search-zero` + "Limpar filtros" | EmptyState |
| Erro de seção | ErrorState inline; resto da tela funciona | ErrorState |
| Erro de tela | ErrorState tela cheia + "Tentar de novo" | ErrorState |
| Erro de ação (mutação) | Toast `error` com ação "Tentar de novo"; formulário mantém os dados | Toast |
| Erro de campo | mensagem sob o campo, foco vai ao primeiro campo inválido no submit | Field |
| Offline | OfflineBanner; mostra cache do TanStack Query; ações de escrita desabilitadas com tooltip "Disponível quando você voltar a ficar online" (chat: mensagem fica `sending` e envia ao reconectar) | OfflineBanner |
| Sucesso | Toast para ações rápidas; SuccessState para fluxos (pagamento, publicação, onboarding criador) | Toast, SuccessState |
| Otimista | curtir, seguir, salvar na lista, marcar como lida: atualiza na hora e desfaz com Toast se falhar | — |

Microcopy: verbo primeiro nos botões ("Gerar Pix de R$ 14,90", "Enviar denúncia"); nunca "OK"/"Enviar" genérico; erros nunca culpam ("Não conseguimos carregar…", não "Você errou…").

### 5.2 Motion

| Token | Duração | Easing | Uso |
|---|---|---|---|
| `instant` | 80ms | standard | pressed, cor de ícone |
| `fast` | 150ms | standard | hover, foco, chip/toggle/radio |
| `base` | 220ms | enter/exit | tabs indicator, fade, toast, modal (scale .96→1 + fade) |
| `slow` | 320ms | enter | BottomSheet, troca de página (fade + 8px), hero carrossel |
| `xslow` | 480ms | standard | check-draw do sucesso, barra do splash |

- Saídas são ~30% mais rápidas que entradas. Animar só `transform` e `opacity` (nunca width/height/top).
- `prefers-reduced-motion: reduce`: durações → 0 (já no CSS), carrossel hero sem autoplay, sem shimmer (skeleton estático), sem parallax, player não faz autoplay do próximo episódio sem toque, transições de página só com fade.
- Haptics (PWA, `navigator.vibrate(10)`) apenas em: curtir, desbloqueio confirmado, publicar.

### 5.3 Acessibilidade

**Contraste verificado (WCAG 2.1, calculado):**
| Combinação | Razão | Resultado |
|---|---|---|
| `text-primary` #F5F6FA sobre `bg` #0B0D17 | 17.9:1 | AAA |
| `text-primary` sobre `surface` #151827 | 16.3:1 | AAA |
| `text-secondary` #B4B8CC sobre `bg` / `surface` / `surface-2` | 9.8 / 9.0 / 8.0 | AAA |
| `text-muted` #9096B0 sobre `surface-2` #1E2236 | 5.4:1 | AA |
| `text-muted` sobre `bg` / `surface` | ≥ 5.5:1 | AA |
| branco sobre `primary` #7C3AED | 5.7:1 | AA |
| branco sobre `primary-hover` #6D28D9 / `pressed` #5B21B6 | 7.1 / 9.0 | AAA |
| `primary-text` #A78BFA sobre `bg` / `surface` / `surface-2` | 7.1 / 6.5 / 5.8 | AA+ |
| `primary-ring` #C4B5FD sobre `primary-subtle` #2E1F5E | 7.7:1 | AAA |
| `accent-pink-text` #FB7185 sobre `surface` | 6.6:1 | AA |
| branco sobre `accent-pink-strong` #E11D48 | 4.7:1 | AA |
| `success-text` #4ADE80 sobre `success-subtle` #0F2A1C | 8.8:1 | AAA |
| `danger-text` #F87171 sobre `surface` | 6.4:1 | AA |
| `warning` #FBBF24 sobre `surface` | 10.6:1 | AAA |
| `border-strong` #5E6690 sobre `surface` (limite de input, 1.4.11) | 3.2:1 | ≥3:1 OK |
| anel de foco `primary-ring` sobre `bg` | 10.5:1 | OK |

**Vetados** (medidos e reprovados): branco sobre `#8B5CF6` (4.2:1 — por isso o hover escurece em vez de clarear); branco sobre `#F43F5E` (3.7:1 — por isso o badge usa `#E11D48`); `border` #2A2F45 como único limite de controle (1.5:1 — só decorativo).

**Regras:**
- Foco visível em tudo que é interativo (`:focus-visible`, anel 2px `primary-ring` + offset 2px; em superfícies `primary` o anel fica externo sobre `bg`).
- Alvos ≥ 44×44 (chips, ícones do header, pontos de paginação, handles de arrastar, radios).
- Todo IconButton tem `aria-label`; ícones decorativos `aria-hidden`.
- Inputs sempre com `<label>` visível; placeholder só como exemplo de formato.
- Cor nunca é o único sinal: status têm texto + ícone; não lida tem ponto **e** peso; gênero tem texto.
- Imagens de capa com `alt` = "Capa de {título}"; ilustrações decorativas `alt=""`.
- Ordem de foco segue a visual; modais prendem foco e devolvem ao gatilho; skip link "Pular para o conteúdo" no desktop.
- Live regions: Toast, contador de caracteres (espaçado), resultados de busca ("12 resultados"), reordenação de episódios, status de upload.
- Player: legendas (WebVTT) com estilo configurável em "Legendas e acessibilidade"; controles operáveis por teclado; nada de autoplay com som.
- Zoom até 200% sem perda: tipografia em `rem`, sem alturas fixas em contêineres de texto.
- `lang="pt-BR"` no `<html>`; datas/números com `Intl` pt-BR ("124,5 mil visualizações" via `Intl.NumberFormat('pt-BR',{notation:'compact'})`).

---

## 6. Inconsistências entre os modelos — decisões

| # | Inconsistência observada | Decisão |
|---|---|---|
| 6.1a | Ícone "Seguindo": coração (04, 05, 06, 07, 08), camadas (09, 12, 13), TV/play empilhado (10) | **`Heart`** (já fixado no briefing). |
| 6.1b | Ícone "Descobrir": bússola (04, 07, 08, 10) vs lupa (05, 06, 09, 12, 13) | **`Compass`**. A lupa fica exclusiva para Buscar (header), evitando dois destinos com o mesmo ícone. |
| 6.1c | Ícone Studio "Novelas": TV (14), camadas (15), tela com play (16); "Ganhos": moedas (14, 15) vs cifrão em círculo (16) | **Novelas = `Layers`** (coleção de novelas; livre porque "Seguindo" usa coração). **Ganhos = `Coins`**. |
| 6.1d | Item ativo da nav: ícone preenchido + barra sob o rótulo (04, 12, 15) vs só cor (06, 07, 08, 13) vs barra no topo (05) | **Ícone preenchido + rótulo `primary-text` + barra 3px sob o rótulo** em ambos os apps. |
| 6.2a | Ordem dos ícones do header: busca→sino (04) vs sino→busca (06, 07, 08, 10) vs só sino (05) | **Busca, depois sino** (sino na extremidade, onde fica o badge, padrão de apps). Em Descobrir a busca é omitida porque a página tem SearchBar. |
| 6.2b | Header de telas internas: logo + linha de título (06, 07, 08, 10, 13) vs logo centralizado com voltar (03, 12) vs logo centralizado sem nada (09, 11) | Três variantes formais: `viewer-root`/`viewer-sub` (logo à esq. + ações; linha de título com voltar) para telas dentro das abas; `focus` (voltar + logo centralizado, sem ações) para auth, onboarding, chat, sucesso. Minha lista (12) passa a usar `viewer-sub` (é tela do Perfil). |
| 6.2c | Título da tela: 13 tem logo centralizado e título com voltar; 05/12 título grande sem voltar | Telas **raiz de aba** (Descobrir, Seguindo, Perfil) = título `h1` sem voltar; telas **empilhadas** = voltar + `h2`. |
| 6.3 | Logo "TRAMA Studio" em 3 formas: "TRAMA *Studio*" em itálico roxo colado (14); "TRAMA \| Studio" com divisória e Studio roxo (15); "TRAMA \| Studio" com Studio cinza (16) | **`TRAMA │ Studio`**: wordmark TRAMA branco + divisória vertical 1px `border-strong` (altura 60% do logo, margem 12px) + "Studio" em Montserrat 600 `primary-text`, sem itálico. Versão única em SVG. |
| 6.4 | Triângulo de play do logo: dentro do "A" central (01, 02, 03, 04…) — consistente, mas às vezes com tamanhos diferentes | Triângulo `primary` #7C3AED ocupando o contra-grafismo do segundo "A" (TR**A**MA), arredondado, sempre a mesma proporção no SVG. Variante `mark` (ícone de app) = "A" com play. |
| 6.5 | Abas sublinhadas: ativa branca (07) vs ativa roxa (16) | Ativa **`primary-text`** em ambos + indicador `primary`. |
| 6.6 | Contador de caracteres dentro do campo (10, 15) vs abaixo (14) | **Dentro**, canto inferior direito. |
| 6.7 | Altura de inputs: 52 (03) vs ~44 (14, compactos ao lado do avatar) | **52 padrão**; `size="md"` 44 permitido em formulários de duas colunas (Studio). |
| 6.8 | Badge "Pago"/"Publicada": borda + fundo escuro verde — consistente; "Agendado" roxo, "Rascunho" cinza | Mantido; formalizado em StatusBadge (§4.4). |
| 6.9 | Pagamento aprovado (09) e Chat (11) sem header de ações e sem bottom nav no chat | SuccessState mantém bottom nav (o usuário volta ao app); Chat e Player escondem a bottom nav (composer/controles ocupam a base). |
| 6.10 | Número de episódios diverge (paywall "04 ao 08 (5 episódios)" vs pagamento "24 episódios") | Não é design; registrado para o Agente Social & Monetização: o texto vem do backend (`unlock.episodeCount`). |

---

## 7. Ícones (lucide-react, traço 2px, 24px padrão / 20px em botões / 16px em badges)

Mapa base: Início `House` · Descobrir `Compass` · Seguindo `Heart` · Perfil `User` · Buscar `Search` · Notificações `Bell` · Voltar `ArrowLeft` (telas) / `ChevronLeft` (modelo 07/11 — **decisão: `ArrowLeft` em tudo**) · Mais `MoreVertical` (linhas) / `MoreHorizontal` (header) · Fechar `X` · Play `Play` (preenchido em botões) · Bloqueado `Lock` · Minha lista `Bookmark` · Compartilhar `Share2` · Comentários `MessageCircle` · Anexo `Paperclip` · Enviar `SendHorizontal` · Câmera `Camera` · Capa `ImagePlus` · IA `Sparkles` · Direitos `ShieldCheck` · Arrastar `GripVertical` · Agendado `CalendarDays` · Rascunho `Pencil` · Studio `Clapperboard` · Novelas `Layers` · Publicar `SquarePlus` · Analytics `ChartNoAxesColumn` · Ganhos `Coins` · Cartão `CreditCard` · Compras `ShoppingCart` · Sair `LogOut` · Idioma `Globe` · Ajuda `CircleHelp` · Termos `FileText` · Legendas `Captions` · Reprodução automática `SquarePlay` · Bloqueados `Ban` · Offline `WifiOff` · Sucesso `CircleCheck` · Erro `AlertCircle`.
Ícones adicionais usados pelos planos (revisão cruzada): `CalendarClock` (estreia agendada), `ShieldAlert` (decisão de moderação), `ShieldCheck` (denúncia/conta em dia), `Flag` (minhas denúncias), `Database` (privacidade e dados), `Users` (supervisão familiar), `MonitorSmartphone` (sessões), `Clapperboard` (trailer), `SquarePlay` (novo episódio), `ScanFace` (verificação de identidade).
Ícone ativo da nav: mesma forma com `fill="currentColor"` (lucide permite via prop). **Pix não existe no lucide → asset próprio.**

---

## 8. Assets necessários

| Asset | Formato / tamanhos | Observações |
|---|---|---|
| `logo-trama.svg` | SVG, wordmark branco + play `#7C3AED` | redesenhar vetorialmente a partir de 01; versão `currentColor` para uso monocromático |
| `logo-trama-studio.svg` | SVG | decisão §6.3 |
| `logo-mark.svg` | SVG quadrado | "A" com play — base de favicon e ícone PWA |
| `icon-pix.svg` | SVG 24px, `currentColor` | símbolo oficial do Pix (seguir manual de marca do BCB; não distorcer; grafia "Pix") |
| `rating-*.svg` (L, 6, 10, 12, 14, 16, 18) | SVG | selos oficiais de classificação indicativa a partir do manual ClassInd vigente (§4.7) |
| Favicon | `favicon.ico` (16/32/48), `icon.svg`, `apple-touch-icon.png` 180 | fundo `#0B0D17` |
| Ícones PWA | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (área segura 80%), `badge-72.png` monocromático para notificações push | `theme_color` e `background_color` `#0B0D17` |
| Splash | `splash-film.svg`/`.webp` (rolos de filme roxos de 01), telas de abertura iOS (`apple-touch-startup-image`) nos tamanhos principais | decorativo, `aria-hidden` |
| Onboarding | 3 ilustrações 3D (slide 1 = feira Zé Limão/Tomate; slides 2 e 3 a produzir: "assista onde parou", "converse com criadores") | WebP/AVIF, 1080×1350, com versão 2x |
| Ilustrações de EmptyState (estilo 3D do 12, fundo transparente ou integrado) | Minha lista vazia (existe), Seguindo vazio, Notificações vazias, Busca sem resultado, Chat/Inbox vazio, Compras vazias, Studio sem novelas, Studio sem episódios, Ganhos sem saldo, Erro/offline genérico | 800×600 WebP; personagem recorrente Zé Limão para consistência |
| Ilustração "Esqueceu a senha" | SVG traço roxo (envelope + chave) de 03 | estilo linha, `primary` — mesmo estilo para "E-mail enviado" e "Verifique seu e-mail" |
| Arte de CategoryTile | PNG/WebP recortado por gênero (Comédia, Drama, Ficção, Aventura, Fantasia, Surreal, Romance, Suspense) | personagem à direita, fundo transparente |
| Avatar padrão | SVG neutro (silhueta em `surface-3`) | fallback quando sem foto e sem nome |
| Placeholder de capa | SVG `surface-2` + ícone `Film` | imagem quebrada/ausente |
| Imagens de mock (MSW) | capas 2:3, 16:9, avatares, thumbs de episódio das novelas dos modelos | em `public/mock/`, usadas só em desenvolvimento |
| OG image | 1200×630 padrão + template dinâmico por novela (`next/og`) | compartilhamento |

---

## 9. Entregáveis para a implementação (checklist)

1. `src/styles/tokens.css` + `tailwind.config.ts` (blocos §2.7/§2.8) + variáveis shadcn mapeadas.
2. Fontes em `src/app/fonts.ts` (Montserrat 600/700/800, Inter 400/500/600).
3. Componentes em `src/components/ui/` (primitivos: Button, IconButton, Input, Textarea, Select, Switch, Radio, RadioCard, Checkbox, Chip, Tabs, Badge, Avatar, ProgressBar, Spinner, Skeleton, Modal, BottomSheet, Toast) e `src/components/trama/` (compostos: AppHeader, BottomNav/SideNav, Logo, SearchBar, FilterChips, NovelaCard, EpisodeRow, CategoryTile, NotificationItem, ChatBubble/Composer, SettingsList, Stepper, PriceSummary, InfoCallout, CoverPicker, UploadDropzone, VideoPlayer, EmptyState, SuccessState, ErrorState, OfflineBanner, SectionHeader, PaywallModal).
4. Página interna `/dev/design-system` (só em desenvolvimento) mostrando cada componente em todos os estados — serve de catálogo e de alvo para testes visuais do Playwright.
5. Teste de acessibilidade automatizado (axe via Playwright) nas telas críticas.
6. Componentes de domínio (§4.6) e de conformidade (§4.7: `RatingBadge`, `AiBadge`, `CookieBanner`, `ConsentCheckbox`, `AgeGate`, `AgeAssuranceFlow`, `ProtocolCard`, `SellerInfo`) no catálogo `/dev/design-system`.
