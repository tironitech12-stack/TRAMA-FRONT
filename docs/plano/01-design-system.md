# 01 — Design system TRAMA

> ⚑ Cores de marca e proporções exatas dependem dos modelos de tela, que não estão disponíveis. Os valores abaixo são **propostas** a conferir.

## Princípios
1. O vídeo é o centro. A interface some quando se assiste.
2. Escuro por padrão (consumo à noite, no celular). Tema claro opcional.
3. Polegar primeiro: ações principais na metade de baixo da tela.
4. Preço e idade nunca ficam escondidos.
5. Sem padrões enganosos: sem contagem falsa, sem botão de recusar disfarçado.

## Tipografia
- Títulos: **Montserrat** 600/700. Texto e interface: **Inter** 400/500/600.
- Carregar com `next/font`, sem layout shift.
- Escala (px / altura de linha): display 32/40, h1 24/32, h2 20/28, h3 17/24, corpo 15/22, pequeno 13/18, legenda 11/16.
- Nunca abaixo de 11 px. Texto corrido mínimo 15 px.

## Cores (proposta, tema escuro)
| Token | Valor | Uso |
|---|---|---|
| `--bg` | #0B0B10 | fundo |
| `--surface` | #15151C | cartões |
| `--surface-2` | #1F1F29 | elevação, campos |
| `--border` | #2C2C3A | bordas |
| `--text` | #F5F5F7 | texto principal |
| `--text-muted` | #A6A6B5 | texto secundário |
| `--brand` | #E11D74 | ação principal ⚑ |
| `--brand-fg` | #FFFFFF | texto sobre a marca |
| `--accent` | #7C5CFF | destaque secundário |
| `--success` | #22C55E | confirmação |
| `--warning` | #F59E0B | aviso |
| `--danger` | #EF4444 | erro, destruição |
| `--premium` | #F5B301 | Premium |

Regras: contraste de texto ≥ 4,5:1 e de elementos de interface ≥ 3:1 (WCAG 2.2 AA). **Conferir cada par antes do código** com validador de contraste; os valores acima não foram medidos.

Selos de classificação indicativa: usar as cores oficiais do ClassInd (L, 10, 12, 14, 16, 18). ⚠ Confirmar a cor oficial da faixa 16 antes de usar.

## Espaçamento, forma, elevação
- Grade de 4 px; passos 4, 8, 12, 16, 24, 32, 48.
- Raios: 8 (campos), 12 (cartões), 20 (folhas), 999 (pílulas).
- Elevação por borda e superfície mais clara, não por sombra pesada.
- Alvo de toque ≥ 44×44 px. Margem lateral 16 px.

## Movimento
- Durações: 120 ms (micro), 200 ms (padrão), 320 ms (folhas e telas).
- Só `transform` e `opacity`. Respeitar `prefers-reduced-motion`: sem deslizar, só esmaecer.
- Autoplay de vídeo respeita "reduzir movimento" e economia de dados.

## Componentes
**Base:** Botão (primário, secundário, fantasma, perigo, ícone), Campo de texto, Área de texto, Seleção, Caixa de marcação, Interruptor, Rádio, Abas, Chips, Selo, Avatar, Divisor.
**Feedback:** Toast, Banner, Diálogo, Folha inferior (bottom sheet), Esqueleto, Indicador de progresso, Estado vazio, Estado de erro.
**Conteúdo:** Cartão de novela (capa 2:3), Carrossel, Grade, Item de episódio, Selo de classificação, Selo "Feito com IA", Selo de preço, Barra de progresso do episódio.
**Vídeo:** Player vertical, Controles, Legendas, Seletor de qualidade, Tela de bloqueio (paywall) e tela de idade.
**Social:** Comentário, Campo de comentário, Curtir/Salvar/Compartilhar, Seguir, Denunciar.
**Pagamento:** Resumo de pedido, Seletor Pix/cartão, QR Pix com copiar código, Campo de cartão, Linha de assinatura.
**Studio:** Editor de roteiro, Cartão de personagem, Linha do tempo de episódios, Painel de geração, Gráfico simples, Tabela.
**Navegação:** Barra inferior (Início, Explorar, Minha lista, Perfil; "Studio" para criadores), Barra superior, Menu lateral (desktop).

Todo componente tem: estados (normal, foco, ativo, desativado, carregando, erro), foco visível de 2 px, rótulo acessível e teste de unidade.

## Acessibilidade
- Legendas obrigatórias, tamanho e fundo configuráveis.
- Tudo navegável por teclado; foco preso em diálogos e devolvido ao fechar.
- Erros em texto, nunca só por cor. Ordem de leitura = ordem visual.
- Alternativa em texto para capas e avatares.
