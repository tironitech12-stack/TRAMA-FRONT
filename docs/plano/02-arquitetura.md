# 02 — Arquitetura do frontend

## Pastas
```
src/
  app/                    # rotas (App Router)
    (publico)/            # início, explorar, novela, canal
    (auth)/               # entrar, cadastrar, recuperar
    (app)/                # área logada: lista, perfil, conta
    assistir/[slug]/[ep]/ # player em tela cheia
    studio/               # área do criador
    legal/                # termos, privacidade, classificação, IA
  componentes/            # ui/ (base), dominio/ (novela, player, pagamento)
  funcionalidades/        # espectador/, social/, pagamento/, studio/
  lib/api/                # cliente HTTP, tipos, erros, adaptadores
  lib/mocks/              # MSW: handlers e fixtures
  lib/auth/ lib/idade/ lib/analytics/
  estilos/                # tokens.css
```

## Mapa de rotas
**Público:** `/` início · `/explorar` · `/buscar` · `/novela/[slug]` · `/novela/[slug]/episodios` · `/c/[handle]` · `/categoria/[slug]` · `/em-alta`
**Assistir:** `/assistir/[slug]/[ep]` (+ estados: bloqueado, restrito por idade, sem rede)
**Auth:** `/entrar` · `/cadastrar` · `/recuperar` · `/verificar-idade` · `/responsavel`
**Conta (logado):** `/minha-lista` · `/historico` · `/u/[username]` · `/notificacoes` · `/conta` · `/conta/dados` · `/conta/privacidade` · `/conta/seguranca` · `/conta/assinatura` · `/conta/pagamentos` · `/conta/acessibilidade`
**Pagamento:** `/comprar/episodio/[id]` · `/comprar/temporada/[id]` · `/premium` · `/pagamento/[id]` · `/pagamento/[id]/sucesso`
**Studio:** `/studio` · `/studio/novelas` · `/studio/novelas/nova` · `/studio/novelas/[id]` (visão, roteiro, personagens, episódios, publicar) · `/studio/audiencia` · `/studio/ganhos` · `/studio/saques` · `/studio/comentarios` · `/studio/configuracoes`
**Legal:** `/legal/termos` · `/legal/privacidade` · `/legal/cookies` · `/legal/classificacao` · `/legal/ia` · `/legal/reembolso` · `/denunciar`

A contagem exata das telas fica em `03`, `04` e `05`.

## Renderização
- Páginas públicas (início, novela, canal): Server Components com cache e revalidação. Boas para SEO e compartilhamento.
- Player e interações: componentes de cliente.
- Área logada e Studio: dinâmicas, sem cache compartilhado.
- Antes de codar, ler `node_modules/next/dist/docs/` da versão instalada (cache, `proxy.ts` x `middleware.ts`, rotas).

## Camada de API
- Um único cliente em `lib/api` com tipos gerados do contrato (OpenAPI do backend, ❓ BACKEND se existe).
- Erros padronizados: `{ codigo, mensagem, campos? }`. A interface mostra mensagem humana e ação de recuperação.
- Paginação por cursor. Idempotência em pagamentos (chave por tentativa).
- Mocks com MSW espelham o contrato; trocar mock por backend é só mudar a base da URL.
- Valores em **centavos inteiros** (`preco_centavos`); formatar só na exibição.

## Autenticação
- Sessão por cookie `HttpOnly` emitido pelo backend; nada de token em `localStorage`.
- Rotas protegidas redirecionam para `/entrar?volta=...`.
- Papéis: espectador, criador (com Studio), responsável (conta ligada a menor, se aceitarmos menores).
- Verificação de idade antes de conteúdo com classificação ≥ 16/18.

## Vídeo
- HLS adaptativo (hls.js; Safari usa HLS nativo). Legendas WebVTT.
- URLs de vídeo assinadas, de curta duração. Episódio pago só recebe URL se o backend autorizar.
- Pré-carregar só o próximo episódio e apenas em rede boa.
- Progresso salvo a cada 10 s e ao sair.

## PWA e offline
- Manifesto, ícones, tela de instalação. Service worker só para casca e capas; vídeo pago **não** fica em cache offline no lançamento.
- Página offline amigável.

## Qualidade
- Unidade: Vitest + Testing Library. Fluxos: Playwright (assistir, comprar, publicar).
- Acessibilidade: axe nos fluxos e verificação manual com leitor de tela.
- Desempenho: orçamento de JS por rota, LCP < 2,5 s em rede 4G.
- Analytics com consentimento (LGPD). Nada de rastreio antes de aceitar.

## Segurança
- CSP restritiva, sem `dangerouslySetInnerHTML` com conteúdo de usuário.
- Comentários e textos sempre escapados. Limite de tamanho e de taxa no cliente e no servidor.
- Dados do cartão nunca passam pelo nosso servidor: campo hospedado do provedor de pagamento.

## ❓ Perguntas para o backend
1. Há contrato OpenAPI? Qual o formato de erro?
2. Autenticação: cookie de sessão ou JWT? Login social (Google, Apple)?
3. Como a idade é verificada e o que o backend guarda?
4. Como são representados episódios grátis, pagos e bloqueados? Quem decide o acesso?
5. O número de episódios da temporada vem em qual campo?
6. Preço por episódio e por temporada: por novela ou global?
7. Provedor de pagamento? Pix com QR dinâmico e webhook? Pix Automático na recorrência?
8. Reembolso: tem endpoint? Qual a regra aplicada?
9. Como chegam notificações (push, e-mail, tempo real)?
10. Comentários: moderação prévia ou posterior? Há respostas aninhadas?
11. Geração de vídeo por IA: assíncrona? Como acompanhar o andamento (polling, SSE)?
12. Rotulagem de IA e classificação indicativa: campos por novela ou por episódio?
13. Upload de capas e mídia: URL pré-assinada?
14. Estatísticas do Studio: período, fuso e atraso dos dados.
15. Saque do criador: métodos, prazo, mínimo, impostos.
16. Limites de taxa e códigos de erro para a interface tratar.
17. Exportação e exclusão de dados (LGPD): endpoints e prazo.
18. Denúncias: categorias e retorno ao denunciante.
