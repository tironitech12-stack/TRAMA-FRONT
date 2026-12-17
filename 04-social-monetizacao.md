# 04 — Social, pagamento, conta e telas legais

Estados obrigatórios e critérios gerais: os mesmos de `03-espectador.md`.

## Social (SOC)
- **SOC-01 · Curtir** — ação otimista, desfaz se falhar.
- **SOC-02 · Comentar** — campo com limite de caracteres e contador. Exige conta.
- **SOC-03 · Responder** — um nível de resposta. ❓ BACKEND se haverá mais níveis.
- **SOC-04 · Editar e excluir comentário próprio** — confirmação nomeada na exclusão.
- **SOC-05 · Denunciar** (`/denunciar` ou folha) — categorias, descrição opcional, confirmação com prazo de resposta.
- **SOC-06 · Bloquear e silenciar usuário** — com lista de bloqueados em Conta.
- **SOC-07 · Seguir criador/novela** — notifica novos episódios.
- **SOC-08 · Seguidores e seguindo** — listas com busca.
- **SOC-09 · Perfil público do criador** (`/c/[handle]`, em conjunto com ESP-08).
- **SOC-10 · Avaliar novela** — nota simples e comentário opcional. ◆ DECISÃO: haver nota.
- **SOC-11 · Listas/coleções** — o usuário monta e compartilha uma lista. ◆ DECISÃO: ficam para depois do lançamento (recomendação).
- **SOC-12 · Mencionar com @** — dependente de SOC-02. Pós-lançamento.
- **SOC-13 · Comentário removido por moderação** — aviso ao autor, com explicação e como contestar.
- **SOC-14 · Central de notificações — preferências** — por tipo e canal.

## Pagamento (PAG)
- **PAG-01 · `/premium`** — benefícios, preços (R$ 19,90/mês ou R$ 199,00/ano, ◆ DECISÃO), quando renova, como cancelar. Sem teste grátis que cobra sem avisar.
- **PAG-02 · `/comprar/episodio/[id]`** — resumo e total.
- **PAG-03 · `/comprar/temporada/[id]`** — "episódios que faltam: N", total (sugestão R$ 14,90). Mostra quais já possui.
- **PAG-04 · Escolha da forma de pagamento** — Pix e cartão. Pix primeiro.
- **PAG-05 · Pix** — QR, copiar código, validade com contagem **real**, atualiza sozinho ao confirmar.
- **PAG-06 · Cartão** — campo hospedado do provedor, 3-D Secure, salvar cartão (opcional e desmarcado).
- **PAG-07 · Processando** — espera com prazo e opção de sair sem perder o pedido.
- **PAG-08 · `/pagamento/[id]/sucesso`** — recibo, botão "Assistir agora".
- **PAG-09 · Falha de pagamento** — causa em linguagem simples e como tentar outra forma.
- **PAG-10 · `/conta/pagamentos`** — histórico, recibos para baixar.
- **PAG-11 · `/conta/assinatura`** — plano, próxima cobrança, trocar, **cancelar em até 2 toques**, confirmação do que se perde e até quando vale.
- **PAG-12 · Cartões salvos** — adicionar, remover.
- **PAG-13 · Pedir reembolso** — regra de 7 dias sem episódio assistido (⚠ validar). Mostra elegibilidade antes de pedir.
- **PAG-14 · Cupom/código promocional** — campo discreto. Pós-lançamento.
- **PAG-15 · Dados fiscais** — CPF para nota quando exigido. ❓ BACKEND.
- **PAG-16 · Assinatura expirada/inadimplente** — aviso com ação de regularizar, sem bloquear a conta.

## Conta e configurações (CFG)
- **CFG-01 · `/conta`** — hub.
- **CFG-02 · Dados pessoais** — nome, usuário, foto, e-mail.
- **CFG-03 · Segurança** — trocar senha, sessões ativas, sair em todos os aparelhos, 2 etapas (opcional).
- **CFG-04 · Privacidade** — perfil público ou privado, quem vê atividade, consentimentos revogáveis.
- **CFG-05 · Seus dados (LGPD)** — baixar dados e excluir conta, com explicação de prazos.
- **CFG-06 · Excluir conta** — confirmação com digitação, explica o que acontece com assinatura e compras.
- **CFG-07 · Notificações** — por tipo.
- **CFG-08 · Reprodução** — qualidade, autoplay, dados móveis, legendas.
- **CFG-09 · Acessibilidade** — tamanho de legenda, contraste alto, reduzir movimento.
- **CFG-10 · Idioma e região** — pt-BR; estrutura preparada para outros.
- **CFG-11 · Controle parental / tempo de uso** — limites e lembrete de pausa. Obrigatório se aceitar menores.
- **CFG-12 · Ajuda e suporte** — perguntas frequentes, contato.
- **CFG-13 · Sobre o app** — versão e licenças.

## Telas legais (LEG)
- **LEG-01 · Termos de uso**, **LEG-02 · Política de privacidade**, **LEG-03 · Política de cookies**.
- **LEG-04 · Classificação indicativa** — explica as faixas e como cada novela é classificada.
- **LEG-05 · Conteúdo gerado por IA** — explica o selo e o que é feito por IA.
- **LEG-06 · Política de reembolso e cancelamento**.
- **LEG-07 · Direitos autorais e remoção** — canal para pedir retirada.
- **LEG-08 · Canal do titular de dados (LGPD)** — contato do encarregado.
- **LEG-09 · Diretrizes da comunidade**.
- **LEG-10 · Aviso para menores** — só se aplicável.

## Total: 14 (SOC) + 16 (PAG) + 13 (CFG) + 10 (LEG) = 53 itens; vários são pós-lançamento (SOC-11, SOC-12, PAG-14) e LEG-10/CFG-11 dependem da ◆ DECISÃO sobre menores.

## ⚠ Pontos legais a validar com advogado
Direito de arrependimento em conteúdo digital, regra de reembolso, proibição de loot box, faixa de idade aceita, texto do selo de IA (PL 2338 ainda em tramitação).
