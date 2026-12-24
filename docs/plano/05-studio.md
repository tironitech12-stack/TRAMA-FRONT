# 05 — Studio do criador

O Studio é onde o criador faz e publica novelas com IA. Rotas sob `/studio`. Estados obrigatórios e critérios gerais como em `03`. Telas em desktop e celular; edição longa é pensada para desktop, mas nada fica bloqueado no celular.

## Entrada
- **STU-01 · Tornar-se criador** — explica regras, rotulagem de IA, direitos autorais; aceite de termos do criador.
- **STU-02 · Perfil do canal** — nome, @handle, foto, capa, bio. ⚠ Verificação de identidade para receber pagamentos (❓ BACKEND).
- **STU-03 · Dados de recebimento** — conta/Pix, CPF/CNPJ.

## Painel
- **STU-04 · `/studio`** — resumo: visualizações, novos seguidores, ganhos do mês, pendências (ex.: episódio aguardando revisão).
- **STU-05 · Avisos da plataforma** — aprovações, reprovações, mudanças de regra.

## Novelas
- **STU-06 · `/studio/novelas`** — lista com status (rascunho, em geração, em revisão, publicada, retirada).
- **STU-07 · `/studio/novelas/nova`** — assistente: título, gênero, sinopse, classificação indicativa sugerida, capa.
- **STU-08 · Visão da novela** — abas: Visão geral, Roteiro, Personagens, Episódios, Publicação.
- **STU-09 · Roteiro** — editor por cena, com ajuda da IA para sugerir, reescrever e resumir. Salva automaticamente. Histórico de versões.
- **STU-10 · Personagens** — ficha (nome, idade, traços, aparência), imagens de referência, voz. Aviso de que é personagem de IA.
- **STU-11 · Cenários/estilo** — referência visual e tom da novela.
- **STU-12 · Lista de episódios** — arrastar para ordenar, status, preço.
- **STU-13 · Editor de episódio** — roteiro do episódio, cenas, falas, duração prevista.
- **STU-14 · Gerar episódio** — painel de geração com custo estimado, fila e andamento (❓ BACKEND se por polling ou SSE). Permite cancelar.
- **STU-15 · Prévia do episódio** — player de revisão com legendas.
- **STU-16 · Legendas** — gerar e revisar. Obrigatória para publicar.
- **STU-17 · Classificação indicativa** — questionário de conteúdo e sugestão da faixa.
- **STU-18 · Rotulagem de IA** — confirma o que foi feito por IA. Obrigatória.
- **STU-19 · Preço e acesso** — quantos episódios grátis, preço do episódio, preço dos que faltam. Mostra a faixa permitida.
- **STU-20 · Publicar/agendar** — checklist de pendências, data e hora, confirmação.
- **STU-21 · Novela retirada ou reprovada** — motivo e como recorrer.

## Audiência e dinheiro
- **STU-22 · `/studio/audiencia`** — visualizações, retenção por episódio, de onde vêm, período selecionável.
- **STU-23 · Desempenho por episódio** — onde as pessoas saem.
- **STU-24 · `/studio/ganhos`** — receita por novela e por tipo (episódio, temporada, Premium), descontada a taxa. ◆ DECISÃO: taxa da plataforma.
- **STU-25 · `/studio/saques`** — saldo, pedir saque, histórico, prazos.
- **STU-26 · Documentos fiscais** — informes e notas. ❓ BACKEND.

## Comunidade
- **STU-27 · `/studio/comentarios`** — fila de comentários com responder, fixar, ocultar, denunciar.
- **STU-28 · Seguidores** — lista e números.

## Configurações
- **STU-29 · Configurações do canal** — notificações, colaboradores (pós-lançamento), pausar canal.
- **STU-30 · Ajuda do Studio** — guias e contato.

## Total: 30 telas.

## Regras
- Nenhum episódio publica sem classificação, rotulagem de IA e legendas.
- Conteúdo que imite pessoa real ou uso de voz/imagem de terceiros exige declaração (⚠ validar texto).
- Custo de geração é sempre mostrado antes de confirmar; sem cobrança surpresa.
- Rascunhos nunca se perdem: salvamento automático e aviso ao sair com alterações.
- Ações destrutivas (excluir novela) pedem confirmação nomeada.
