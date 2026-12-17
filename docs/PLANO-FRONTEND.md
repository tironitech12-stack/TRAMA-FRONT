# TRAMA — Plano do frontend (resumo)

Rede social de novelas criadas por IA. Plano **refeito** em 17/12/2026 depois que a versão anterior se perdeu. Nenhum código de app foi escrito: o código só começa depois de conectar o backend.

> ⚑ Os modelos de tela (.zip) não estavam disponíveis. Cores, proporções e textos exatos precisam ser conferidos contra eles.
> ⚠ A pesquisa de mercado e a pesquisa legal (`docs/estudo/`) **ainda não foram refeitas**. Os pontos legais aqui vêm do conhecimento prévio e devem ser validados com advogado.

## Documentos
- `plano/00-briefing-base.md`: regras comuns, stack, convenções.
- `plano/01-design-system.md`: tokens, tipografia, componentes.
- `plano/02-arquitetura.md`: rotas, pastas, API, auth, vídeo, PWA, 18 perguntas ao backend.
- `plano/03-espectador.md`: 34 itens (8 entrada, 26 espectador).
- `plano/04-social-monetizacao.md`: 53 itens (14 social, 16 pagamento, 13 conta, 10 legal).
- `plano/05-studio.md`: 30 telas.

**Total: 117 itens.** Alguns são pós-lançamento ou condicionais (menores de idade).

## Ordem de construção (após o backend)
1. Fundação: projeto, tokens, componentes base, mocks, autenticação.
2. Descoberta: início, explorar, buscar, página da novela.
3. Player: vídeo, legendas, progresso, estados de erro e de idade.
4. Conta e legal: cadastro, idade, configurações, telas legais, LGPD.
5. Social: curtir, comentar, seguir, denunciar.
6. Pagamento: Pix, cartão, paywall, assinatura, reembolso.
7. Studio: canal, novela, roteiro, geração, publicação.
8. Studio: audiência, ganhos, saques.
9. PWA, desempenho, acessibilidade, testes de ponta a ponta.

## ◆ Decisões que dependem de você (recomendação entre parênteses)
1. Aceitar menores de 16? (Não, no lançamento; só 16+ com verificação de idade.)
2. Ter assinatura Premium? (Sim: R$ 19,90/mês ou R$ 199,00/ano.)
3. Episódios grátis por novela? (3 a 5.)
4. Taxa da plataforma sobre as vendas dos criadores?
5. Regra de reembolso? (7 dias, sem episódio assistido; validar com advogado.)
6. Preço do episódio e dos "episódios que faltam"? (R$ 2,90 e R$ 14,90.)
7. Método de verificação de idade?
8. Ter nota/avaliação de novelas e listas compartilháveis? (Depois do lançamento.)

## ⚠ A validar com advogado
Direito de arrependimento em conteúdo digital, proibição de loot box, faixa de idade aceita, cor oficial da faixa 16 da classificação indicativa, texto da rotulagem de IA (PL 2338 em tramitação).

## Premissas técnicas a conferir antes de codar
Rotas em português; `middleware.ts` x `proxy.ts` no Next 16.5 (ler `node_modules/next/dist/docs/`).

## Divergência dos modelos
Temporada completa aparecia como 5 episódios (modelo 07) e 24 (modelo 08): a tela usa o número que vier do backend.
