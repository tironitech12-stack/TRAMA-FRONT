# 03 — Telas do espectador e da entrada

Formato: **ID · rota** — objetivo. Estados obrigatórios em toda tela: carregando (esqueleto), vazio, erro com "Tentar de novo", offline. Critério de pronto geral: passa em axe, funciona em 375 px, teclado completo, texto 100% em português.

## Entrada e conta (AUT)
- **AUT-01 · `/` (primeira visita)** — boas-vindas curtas, prévia de novelas, botões Entrar e Cadastrar. Navegar sem conta é permitido.
- **AUT-02 · `/cadastrar`** — e-mail ou telefone, senha, aceite de Termos e Privacidade (caixas separadas, não pré-marcadas), data de nascimento.
- **AUT-03 · `/entrar`** — e-mail e senha, login social (❓ BACKEND), link de recuperação.
- **AUT-04 · `/recuperar`** — pedir link e definir nova senha (duas telas).
- **AUT-05 · `/verificar-idade`** — confirma idade antes de conteúdo 16+/18. ◆ DECISÃO: método (declaração, documento, estimativa facial). ⚠ ECA Digital exige mecanismo confiável.
- **AUT-06 · `/responsavel`** — vínculo de conta de menor com responsável. Só existe se ◆ DECISÃO aceitar menores de 16 (recomendação: não, no lançamento).
- **AUT-07 · Escolha de gostos** — 3 a 5 gêneros; pode pular.
- **AUT-08 · Consentimento de cookies e dados** — banner com "Aceitar", "Recusar" e "Escolher", com peso visual igual.

## Descoberta (ESP)
- **ESP-01 · `/` início (logado)** — destaque, "Continuar assistindo", "Novas estreias", "Em alta", por gênero.
- **ESP-02 · `/explorar`** — categorias, filtros (gênero, classificação, grátis, completas).
- **ESP-03 · `/buscar`** — busca com sugestões, histórico recente, resultado vazio útil.
- **ESP-04 · `/categoria/[slug]`** — grade com ordenação.
- **ESP-05 · `/em-alta`** — ranking do dia e da semana.
- **ESP-06 · `/novela/[slug]`** — capa, sinopse, selos (idade, "Feito com IA"), elenco, episódios, botão Assistir/Continuar, Salvar, Compartilhar. Preço visível se houver episódios pagos.
- **ESP-07 · `/novela/[slug]/episodios`** — lista por temporada com estado de cada um (grátis, comprado, bloqueado, assistido).
- **ESP-08 · `/c/[handle]`** — canal do criador: novelas, seguidores, Seguir.
- **ESP-09 · Elenco/personagem** — folha com ficha do personagem. Mostra que é personagem de IA.

## Assistir (ESP)
- **ESP-10 · `/assistir/[slug]/[ep]`** — player vertical em tela cheia, legendas, velocidade, qualidade, próximo episódio, progresso, curtir, comentar, salvar.
- **ESP-11 · Painel de comentários** — folha sobre o vídeo, sem parar a reprodução.
- **ESP-12 · Fim de episódio** — próximo automático em 5 s, com opção de cancelar. Sem pegadinha de compra.
- **ESP-13 · Episódio bloqueado (paywall)** — mostra o que se ganha, preço **total** claro, opções: comprar episódio, comprar os episódios que faltam, Premium. Botão de voltar tão visível quanto o de comprar.
- **ESP-14 · Restrito por idade** — explica por quê, leva para AUT-05.
- **ESP-15 · Sem rede / erro de vídeo** — tenta de novo e mostra o que fazer.
- **ESP-16 · Configurações do player** — qualidade, legendas, dados móveis.

## Minha área (ESP)
- **ESP-17 · `/minha-lista`** — salvas, com remover.
- **ESP-18 · `/historico`** — assistidos, com apagar item ou tudo.
- **ESP-19 · `/notificacoes`** — novo episódio, resposta a comentário, pagamentos.
- **ESP-20 · `/u/[username]`** — perfil do espectador (público/privado conforme ajuste).
- **ESP-21 · Compartilhar** — folha com link e cartão de pré-visualização. Link de episódio pago mostra só a prévia.

## Estados globais
- **ESP-22 · 404**, **ESP-23 · Erro geral**, **ESP-24 · Manutenção**, **ESP-25 · Offline (PWA)**, **ESP-26 · Convite para instalar o app**.

## Total: 8 (AUT) + 26 (ESP) = 34 itens, sendo AUT-06 condicional.

## Regras que valem em todas
- Selo de idade e "Feito com IA" aparecem em ESP-06, ESP-07 e no player.
- Preços sempre em R$ com total final. Nada de moeda virtual.
- Autoplay do próximo episódio pode ser desligado em Configurações.
- Conta nova sem 16 anos: bloqueio com explicação respeitosa (se ◆ DECISÃO = só 16+).

## Divergência dos modelos a resolver
Numeração de episódios fora de sequência e "5 x 24 episódios" na temporada: a tela usa o campo vindo do backend (`episodios_restantes`) e nunca um número fixo. ❓ BACKEND confirmar o campo.
