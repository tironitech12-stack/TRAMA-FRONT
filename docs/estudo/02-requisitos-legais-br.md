# TRAMA — Requisitos legais e regulatórios que afetam o Frontend (Brasil, dez/2026)

> **AVISO: isto não é parecer jurídico.** É um levantamento técnico feito a partir de fontes públicas (muitas delas secundárias: imprensa e escritórios de advocacia) para orientar o desenho das telas. Vários pontos estão em regulamentação ou em disputa. **Antes do lançamento, valide com advogado(a) especializado(a) em direito digital, consumidor e proteção de dados.** Onde a fonte é incerta, está marcado com ⚠.

Data de referência: 17/12/2026. IDs de tela seguem o briefing (`ESP-xx`, `SOC-xx`, `STU-xx`). Prioridade:
- **[P0] obrigatório para lançar**: risco legal direto se faltar.
- **[P1] recomendado**: boa prática, regra em regulamentação, ou forma de reduzir risco.

---

## Resumo do panorama (o que mudou até dez/2026)

| Tema | Situação em dez/2026 |
|---|---|
| ECA Digital (Lei 15.211/2025) | **Em vigor desde 17/03/2026** (Lei 15.352/2026 fixou a data). Regulamentado pelo Decreto 12.880/2026. Fiscalização pela ANPD (agora agência reguladora). Multas de até R$ 50 milhões por infração. |
| Aferição de idade | ANPD publicou o **Guia "Mecanismos de Aferição de Idade" em 09/12/2026**. A ANPD vai usar o guia como referência na fiscalização **a partir de 18/03/2027**. A imprensa diz que a autodeclaração pura não basta. |
| Classificação indicativa | Portaria MJSP 502/2021 (com alterações). **Nova faixa "6 anos" criada em out/2025**, e a política passou a valer para apps e serviços com curadoria automatizada. |
| IA (PL 2338/2023) | Aprovado no Senado (dez/2024) e **ainda tramitando na Câmara** (sem votação confirmada até a última fonte encontrada). Não há lei geral de rotulagem de IA em vigor. O TSE exige rótulo só para propaganda eleitoral (Res. 23.755/2026). |
| Marco Civil art. 19 | STF (jun/2025, Temas 533 e 987): **art. 19 é parcialmente inconstitucional**. Notificação extrajudicial basta para vários ilícitos. Há dever de cuidado contra falha sistêmica, e as plataformas precisam ter autorregulação (sistema de notificações, devido processo, relatório de transparência). |
| SAC / cancelamento | **Decreto 13.135/2026** (em vigor desde 02/11/2026) revogou o Decreto 11.034/2022. A opção de cancelar deve aparecer em todos os níveis, sem trocar de canal, e o consumidor recebe comprovante. |
| Acessibilidade | LBI art. 63 + **ABNT NBR 17225:2025** (baseada em WCAG 2.2). Ainda não há regra específica de legenda/audiodescrição para VOD (há ação do MPF). |
| LGPD (direitos do titular) | O regulamento da ANPD sobre direitos do titular passou por consulta pública (out–dez/2025) e ⚠ não foi confirmado como final. Valem os arts. 18 e 19 da LGPD. Guia de cookies da ANPD (2022). |

---

## 1. LGPD — Lei Geral de Proteção de Dados (Lei 13.709/2018)

### 1.1 Transparência e consentimento
**Requisito:** informar finalidade, base legal, compartilhamento e direitos (arts. 6º, 9º). O consentimento precisa ser livre, informado, inequívoco e por finalidade (art. 8º), e revogável com a mesma facilidade com que foi dado.

**Impacto na UI:**
- **Cadastro (ESP auth/sign-up)**: links visíveis para "Termos de Uso" e "Política de Privacidade" antes do botão "Criar conta". Aceite dos Termos com checkbox **desmarcado por padrão** (não use "ao continuar você concorda" escondido). Consentimentos opcionais (e-mail de marketing, push promocional, personalização) ficam em **checkboxes separados e desmarcados**.
- **Permissões do sistema (push, câmera e microfone para anexos de chat)**: mostrar uma tela explicativa antes do prompt nativo, explicando o motivo.
- **Configurações (SOC Configurações / ref. 13)**: seção **"Privacidade e dados"** com toggles para revogar cada consentimento opcional, link para a Política e o nome e contato do Encarregado (DPO).
- **Componente** `<ConsentCheckbox>` com texto + link + estado registrado (versão da política aceita e timestamp enviados ao backend).

**Prioridade:** P0.

### 1.2 Cookies e rastreamento (PWA/web)
**Requisito:** a ANPD (Guia "Cookies e Proteção de Dados Pessoais", 2022) recomenda banner em duas camadas, com botão "Rejeitar" visível já na primeira camada e com o **mesmo destaque visual** de "Aceitar". Cookies não necessários **desligados por padrão**. Não dificultar a rejeição.

**Impacto na UI:**
- `<CookieBanner>` no primeiro acesso web, com três botões de mesmo peso: **"Aceitar todos" · "Rejeitar não essenciais" · "Personalizar"**. Sem pré-marcação.
- `<CookiePreferencesSheet>` (2ª camada) por categoria: Necessários (fixo), Desempenho/analytics, Marketing. Acessível depois em Configurações → Privacidade → "Preferências de cookies" e no rodapé web.
- Scripts de analytics e pixels de marketing **só carregam após o consentimento** (requisito para a camada de arquitetura).
- Contraste dos botões ≥ 4.5:1. Um "rejeitar" apagado já foi apontado como prática inválida.

**Prioridade:** P0 (banner com rejeição fácil). P1 (painel granular completo).

### 1.3 Direitos do titular (art. 18): acesso, correção, portabilidade, eliminação e revogação
**Requisito:** o titular pode confirmar e acessar os dados, corrigir, pedir portabilidade, eliminar dados tratados com consentimento, saber com quem os dados são compartilhados e revogar o consentimento. Para acesso, o art. 19 prevê resposta simplificada imediata ou declaração completa **em até 15 dias**. ⚠ O regulamento da ANPD sobre direitos do titular pode trazer prazos e formatos novos, então acompanhe.

**Impacto na UI:**
- **Configurações → Privacidade e dados → "Baixar meus dados"**: botão que gera a solicitação. Mostra o status ("Solicitado em…", "Pronto para baixar até…") e entrega um arquivo em formato estruturado (JSON/ZIP) com perfil, compras, comentários, mensagens e histórico. Avisa por e-mail/notificação quando ficar pronto.
- **"Excluir minha conta"** (fluxo dedicado, também exigido pelas lojas de apps):
  1. Explicar as consequências: perde acesso aos episódios comprados, a lista e o canal; o saldo de criador precisa ser sacado antes.
  2. Avisar o que **fica retido por obrigação legal**: notas e registros fiscais de compras, registros de acesso por 6 meses (Marco Civil art. 15) e dados de pagamentos a criadores.
  3. Reautenticar (senha ou código).
  4. Confirmar com o nome da ação ("Excluir conta definitivamente"), com período de carência (ex.: 30 dias para reativar) informado.
- **Corrigir dados**: tela "Editar perfil" e, para criadores, "Dados de recebimento" editáveis.
- **"Com quem compartilhamos"**: texto na Política, com link a partir de Privacidade.
- **Canal do titular**: formulário "Fale com o Encarregado (DPO)" em Configurações → Ajuda.

**Prioridade:** P0 (excluir conta, baixar dados, contato do DPO).

### 1.4 Dados de criadores (CPF/CNPJ, chave Pix, dados bancários e documentos)
**Requisito:** CPF e chave Pix são dados pessoais (não são "sensíveis" no sentido do art. 5º, II, mas são de alto risco para fraude). Se houver verificação de identidade por selfie/biometria, isso é **dado sensível** (biometria, art. 11) e exige consentimento específico e destacado ou outra base do art. 11. Valem os princípios de necessidade (art. 6º, III) e segurança (art. 46).

**Impacto na UI (Studio, ref. 14, etapa 3 "Recebimentos", e STU Ganhos):**
- Pedir só o necessário. Explicar em microtexto **por que** cada dado é pedido ("Usamos seu CPF para emitir comprovantes de rendimentos e validar sua chave Pix").
- **Mascarar** sempre depois de salvo: CPF `***.456.789-**`, chave Pix parcialmente oculta, e-mail `jo***@…`. Revelar exige reautenticação.
- **Alterar a chave Pix** exige reautenticação + confirmação por e-mail/código, mais aviso de "período de segurança" (ex.: o primeiro saque para uma chave nova fica retido por 24 h). Isso é antifraude, não exigência legal (P1).
- **Selfie/biometria (KYC)**: tela própria de consentimento destacado ("Coletaremos uma imagem do seu rosto apenas para confirmar sua identidade…"), com opção de entender o motivo e um link para a política.
- Os campos não devem ir para analytics nem logs (regra de arquitetura: mascarar no `api` client e no Sentry).

**Prioridade:** P0 (mascarar, minimizar, consentimento para biometria). P1 (atraso de segurança).

### 1.5 Menores (LGPD art. 14 + ECA Digital)
**Requisito:** os dados de crianças (até 12 anos) exigem consentimento específico de pelo menos um dos pais ou responsável. Para crianças e adolescentes vale sempre o **melhor interesse**. O ECA Digital proíbe perfilamento para publicidade direcionada a menores de 18 (ver seção 2).

**Impacto na UI:** ver seção 2 (vínculo com responsável, padrões protetivos). Na Política de Privacidade, incluir uma seção em **linguagem simples para adolescentes** (P1).

**Prioridade:** P0.

---

## 2. ECA Digital (Lei 15.211/2025) e proteção online de crianças e adolescentes

**Status:** em vigor desde 17/03/2026. Decreto 12.880/2026. A ANPD fiscaliza. A ANPD monitora empresas relevantes desde jan/2026. Uma rede social com chat, comentários, compras e vídeo **está no escopo** (serviço "direcionado ou de acesso provável" por crianças e adolescentes, sobretudo com arte de personagens 3D de frutas e animais, que **atrai o público infantil**).

### 2.1 Aferição de idade
**Requisito:** a lei exige mecanismos confiáveis de aferição de idade, proporcionais ao risco. Segundo a imprensa, a **autodeclaração isolada não basta**. A ANPD publicou o guia definitivo em 09/12/2026 (três tipos de mecanismo, usados sozinhos ou combinados) e vai usá-lo na fiscalização **a partir de 18/03/2027**. Lojas de apps (Apple/Google) também passaram a fornecer sinais de idade.

**Impacto na UI:**
- **Cadastro**: passo "Data de nascimento" (não só "sou maior de 18"). Ele funciona como sinal inicial, e o backend define o mecanismo adicional (sinal da loja de apps, estimativa por selfie, documento, conta do responsável).
- **Componente `<AgeAssuranceFlow>`** plugável e com estados: "Precisamos confirmar sua idade" → escolha de método → processando → aprovado ou reprovado → fallback. O frontend não deve fixar o método no código, porque ele depende do guia da ANPD e do fornecedor escolhido.
- **Conteúdo 18+** (e, por padrão, conteúdo acima da faixa da conta): bloqueado com `<AgeGate>` na página da novela e no player, até a idade ser aferida.
- **Criadores (Studio)**: exigir 18+ verificado para monetizar e sacar. Isso também é necessário para o contrato e para o Pix.

**Prioridade:** P0 (data de nascimento + gate 18+ + arquitetura plugável). Método forte: P0 até 18/03/2027 (confirmar com o jurídico se a TRAMA deve tê-lo já no lançamento).

### 2.2 Contas de menores e supervisão parental
**Requisito:** contas de **menores de 16 anos devem estar vinculadas à conta de um responsável legal**. As plataformas devem oferecer **ferramentas de supervisão parental** fáceis de usar, com bloqueios configuráveis e **informações de tempo de uso e de gastos**. Configurações de privacidade devem vir no nível **mais protetivo por padrão**.

**Impacto na UI (telas novas, "derivadas"):**
- **ESP – Fluxo "Conta de menor"**: se a idade informada for < 16, o fluxo pede o e-mail ou a conta do responsável, que recebe um convite e aprova. Até a aprovação, a conta fica em modo restrito.
- **SOC – Painel "Supervisão familiar"** (em Configurações, no lado do responsável):
  - Faixa etária máxima de conteúdo (classificação indicativa).
  - Liga/desliga para **chat e DMs** (padrão: desligado para menores de 16), comentários e conteúdos de desconhecidos.
  - **Compras**: exigir aprovação do responsável para cada compra (padrão: ligado) e definir limite mensal.
  - **Tempo de uso**: relatório diário/semanal e limite diário.
  - **Gastos**: histórico de compras da conta vinculada.
- **Padrões protetivos para menores**: perfil privado, sem DM de desconhecidos, sem aparecer em "sugestões de perfis", autoplay e notificações noturnas desligados, sem localização.
- Indicador visível para o adolescente de que a conta é supervisionada (transparência).

**Prioridade:** P0 se o app permitir cadastro de menores de 16. **Alternativa de lançamento:** permitir só contas 16+ (ou 18+) e bloquear menores com aferição de idade. Isso reduz o escopo, mas a aferição precisa ser robusta. Decisão de produto e jurídico.

### 2.3 Publicidade e perfilamento
**Requisito:** fica proibida a publicidade direcionada por perfilamento a crianças e adolescentes, assim como coletar dados de menores de 18 para direcionar publicidade comercial.

**Impacto na UI:**
- Para contas < 18: desligar recomendações de **anúncios** personalizados e não exibir banners promocionais personalizados. Recomendação editorial de novelas é diferente de publicidade, mas ⚠ confirme se o feed "Para você" com perfilamento é permitido para menores. O mais seguro é oferecer um feed não personalizado ("Em alta", "Novidades") e ligá-lo por padrão.
- O rótulo **"Patrocinado" / "Publicidade"** deve ser claro em qualquer conteúdo impulsionado (também exigido pelo CDC art. 36 e pelo CONAR).

**Prioridade:** P0.

### 2.4 Compras por menores e mecânicas de jogo
**Requisito:** a supervisão parental inclui os gastos. A lei restringe ou proíbe **caixas de recompensa (loot boxes)** ⚠ (as fontes divergem entre "proíbe" e "restringe"). Padrões manipulativos (dark patterns) dirigidos a menores são vedados.

**Impacto na UI:**
- Paywall (ref. 07) e Pagamento (ref. 08): para conta de menor, o botão vira **"Pedir para meu responsável"** e envia a solicitação ao painel de supervisão.
- **Não criar** mecânicas aleatórias pagas (ex.: "episódio surpresa", "baú de moedas"). Moedas virtuais, se existirem, devem mostrar o preço em R$ sempre.
- Sem contadores de urgência falsos ("só hoje!") nem streaks que punem.

**Prioridade:** P0.

### 2.5 Denúncia e remoção de conteúdo que viola direitos de crianças
**Requisito:** o art. 29 da Lei e o art. 43 do Decreto 12.880/2026 exigem a **remoção sem ordem judicial** de conteúdo que viola direitos de crianças e adolescentes, depois de notificação da vítima, dos responsáveis, do MP ou de entidades. Cada serviço deve ter um **canal de denúncia**. Conteúdo criminoso deve ser removido imediatamente. É vedado monetizar ou impulsionar conteúdo que retrate menores de forma erotizada. ⚠ Segundo a imprensa, o decreto exige autorização judicial para monetizar conteúdo com crianças.

**Impacto na UI:**
- Denunciar (ref. 10, SOC Denúncia): incluir os motivos **"Envolve criança ou adolescente / exploração ou erotização de menores"** (com prioridade máxima no backend) e **"Sou a pessoa retratada ou seu responsável"**.
- Página pública **"Denunciar violação de direitos de crianças"** (sem login) com formulário e link para canais oficiais (Disque 100, SaferNet).
- **Studio, Nova novela (ref. 15)**: declaração obrigatória **"Esta obra não retrata crianças reais"** e, se houver personagens infantis, o aviso de que não pode haver sexualização. Personagens infantis sintéticos realistas exigem cuidado redobrado.

**Prioridade:** P0.

---

## 3. Classificação indicativa (MJSP / ClassInd)

**Requisito:** a Portaria MJSP 502/2021 (com as alterações das Portarias 361/2023 e 454/2023 e a de out/2025) regula a classificação de obras audiovisuais, inclusive em VOD e em apps. Em VOD vale a **autoclassificação**: o responsável atribui a faixa, que vale até eventual validação ou reclassificação pelo MJSP. Desde out/2025 há **nova faixa "6 anos"**, e a política passou a cobrir apps e serviços com curadoria automatizada, com **exibição clara do símbolo e dos descritores de conteúdo**. Faixas: **L, 6, 10, 12, 14, 16, 18**. O app em si também recebe classificação na loja. Em 2026 o governo elevou a do YouTube para 16, um precedente para plataformas com conteúdo de usuários. Obra derivada (ex.: trailer ou teaser) não pode ter classificação inferior à da obra original.

**Impacto na UI:**
- **Componente `<RatingBadge faixa="14" descritores={[...]}>`** com o símbolo oficial (quadrado colorido + número; L verde, 10 azul, 12 amarelo, 14 laranja, 16 vermelho, 18 preto). ⚠ A cor da faixa 6 deve ser conferida no Guia Prático ClassInd 2025. Use os arquivos oficiais do MJSP e não os redesenhe.
- **Onde aparece:**
  - Card da novela (Início, Descobrir, busca): badge pequeno.
  - Página da novela (ref. 07), aba Sobre: badge + **descritores** ("Violência", "Linguagem imprópria", "Drogas", "Conteúdo sexual"…) + "Autoclassificação".
  - **Player**: exibir o símbolo e os descritores **no início de cada episódio** (alguns segundos, no canto) e no painel de informações.
  - Teasers anexados no chat (ref. 11) e trailers: herdam a classificação da novela.
- **Studio, Nova novela (ref. 15)**: um **passo obrigatório "Classificação indicativa"** com um questionário guiado pelos critérios do Guia Prático (violência, sexo/nudez, drogas) que sugere a faixa. O criador confirma, e a faixa fica editável pela moderação. Episódios herdam a faixa, com possibilidade de faixa maior por episódio.
- **Filtro por faixa**: perfis de menores e supervisão parental limitam a faixa máxima. Conteúdo acima da faixa da conta fica oculto ou bloqueado (`<AgeGate>`).

**Prioridade:** P0 (badge + descritores + passo de autoclassificação no Studio + bloqueio por faixa). P1 (exibição animada no início do episódio).

---

## 4. Rotulagem de conteúdo gerado por IA

**Requisito (status):**
- **PL 2338/2023 (marco da IA)**: aprovado no Senado em dez/2024 e em comissão especial na Câmara durante 2026, **sem votação em plenário confirmada** nas fontes encontradas. O texto do Senado prevê transparência e identificação de conteúdo sintético (marcação e aviso). Ainda **não há obrigação legal geral em vigor**, mas a tendência é exigir rotulagem.
- **TSE, Res. 23.755/2026 (altera a 23.610/2019)**: propaganda eleitoral com IA precisa de aviso destacado e acessível. É proibido conteúdo sintético novo sobre candidatos nas 72 h antes e 24 h depois da eleição. Plataformas respondem solidariamente se não removerem. **A eleição de 2026 já passou**, mas a regra volta em 2028 (eleições municipais), e novelas com sátira política podem ser atingidas.
- **CDC (arts. 6º III, 31 e 37)**: informação clara. Não induzir o consumidor a erro (ex.: fazer parecer que atores reais participaram).
- Deepfakes de pessoas reais: há direito de imagem (CC art. 20), a Lei 15.123/2025 agrava a violência psicológica contra a mulher feita com IA, e há crimes contra a honra.

**Impacto na UI (a TRAMA trata IA como identidade do produto, o que é bom: rotular é um diferencial):**
- **Selo `<AIBadge>` "Produzida com IA"** (ícone + texto, não só ícone; com `aria-label`):
  - card da novela, página da novela (perto do título) e overlay do player (no início do episódio, junto com a classificação);
  - teasers compartilhados no chat e links de compartilhamento externo (OG image e texto "Produzida com IA na TRAMA").
- **Página da novela → aba Sobre → "Como foi feita"**: lista de ferramentas e modelos usados (opcional para o criador), o que foi feito por IA (roteiro, imagem, voz, música) e o que foi feito por humanos.
- **Studio, Nova novela (ref. 15)**: o flag "Produzida com IA" já existe no modelo. Torná-lo **obrigatório e não desligável** se qualquer elemento for sintético, com checkboxes de quais elementos. Adicionar as declarações obrigatórias:
  - "Não usa a imagem ou a voz de pessoas reais sem autorização" (deepfake);
  - "Não é propaganda política nem retrata candidatos" (especialmente em ano eleitoral).
- **Marca d'água/metadados** (C2PA ou similar) nos vídeos: tarefa do backend/pipeline. O frontend mostra "Credenciais de conteúdo" se houver (P1).
- **Chat com criador**: se houver respostas automáticas ou de bot, rotular **"Resposta gerada por IA"** (transparência e CDC).
- Denúncia (ref. 10): motivo **"Deepfake / usa a imagem ou a voz de pessoa real"**.

**Prioridade:** P0 (selo visível + declaração no Studio + motivo de denúncia de deepfake). P1 ("Como foi feita", C2PA). Monitorar o PL 2338.

---

## 5. Código de Defesa do Consumidor e bens digitais

Base: CDC (Lei 8.078/1990), **Decreto 7.962/2013 (comércio eletrônico)**, Lei 10.962/2004 e Decreto 5.903/2006 (preços), **Decreto 13.135/2026 (SAC, em vigor desde 02/11/2026)**.

### 5.1 Identificação do fornecedor (Decreto 7.962, art. 2º)
**UI:** rodapé web e "Sobre a TRAMA" em Configurações com **razão social, CNPJ, endereço e contatos**. Na tela de pagamento, um link "Quem vende". Se o vendedor for o criador (marketplace), deixe claro **quem vende e quem intermedia**, porque marketplaces respondem pelo CDC segundo a tese do STF sobre o art. 19.
**Prioridade:** P0.

### 5.2 Preço claro e resumo antes de pagar (CDC arts. 6º III, 31; Decreto 7.962 art. 4º)
**UI:**
- **Paywall (ref. 07)**: preço em R$ **total e final** ("R$ 4,90 · episódio 8", "Temporada 1 completa · 12 episódios · R$ 29,90"). Se houver economia, mostre-a com base real ("economize R$ 28,90 vs. avulso").
- **Pagamento (ref. 08)**: resumo com item, quantidade de episódios, **o que o usuário recebe** (acesso vitalício? por quanto tempo? em quais dispositivos?), taxas (se houver juros no parcelamento: valor de cada parcela, total e CET), total final e forma de pagamento. Link para "Termos de compra".
- Moedas virtuais (se existirem): preço em R$ sempre visível e sem conversões confusas.
- Sem caixas pré-marcadas ("adicionar temporada 2") nem cobranças extras escondidas.
**Prioridade:** P0.

### 5.3 Confirmação e recibo (Decreto 7.962 art. 4º, III)
**UI:**
- **Pagamento aprovado (ref. 09)**: número do pedido, item, valor, forma de pagamento, data e hora, e o botão "Ver recibo".
- **SOC – "Minhas compras"** (Configurações): histórico com recibo de cada compra (PDF/HTML) e status (Pago, Pendente, Estornado). E-mail de confirmação.
- **Nota fiscal**: quando for emitida, mostre o link (obrigação fiscal do backend).
**Prioridade:** P0.

### 5.4 Direito de arrependimento (CDC art. 49: 7 dias para compras fora do estabelecimento)
**Requisito:** vale para compras online. Para conteúdo digital consumido na hora **não há consenso** na doutrina nem na jurisprudência. Parte das fontes aceita exceção quando o consumo começa de imediato **e** o consumidor foi informado prévia e destacadamente. O Decreto 7.962 (art. 5º) exige informar como exercer o direito e permitir exercê-lo **pelo mesmo canal**, com confirmação imediata do pedido.

**Impacto na UI (abordagem conservadora recomendada):**
- **Política**: reembolso integral em até 7 dias para **episódios ou temporadas não assistidos**. Para temporadas parcialmente assistidas, valor proporcional ou integral (decisão jurídica).
- **Pagamento (ref. 08)**: aviso visível perto do botão de pagar: "Você pode pedir reembolso em até 7 dias se ainda não tiver assistido. [Saiba mais]". ⚠ Não use "ao assistir você renuncia ao direito" sem validação jurídica.
- **Minhas compras → compra → "Pedir reembolso"**: fluxo self-service (motivo opcional) → confirmação imediata na tela e por e-mail → status. O estorno sai pelo mesmo meio (Pix devolvido ou estorno no cartão).
**Prioridade:** P0 (botão de reembolso em até 7 dias + informação pré-compra).

### 5.5 Assinaturas (se houver "TRAMA+", passe ou assinatura de canal)
**Requisito:** CDC (art. 39: práticas abusivas), Decreto 7.962 e Decreto 13.135/2026: cancelamento **fácil, pelo mesmo canal, com efeito imediato e comprovante**, sem etapas desnecessárias. ⚠ O decreto de SAC mira setores regulados, mas a Senacon e os Procons o usam como parâmetro.

**UI:**
- Antes de assinar: valor, periodicidade, **data da próxima cobrança**, renovação automática explícita, regras do período de teste (data em que vira pago).
- Lembrete antes do fim do teste e antes da renovação anual (P1).
- **Configurações → Assinaturas → "Cancelar assinatura"** em no máximo 2–3 toques, sem retenção obrigatória. Uma oferta de retenção pode aparecer uma vez, mas com "Continuar cancelamento" com o mesmo destaque. Comprovante na tela e por e-mail, e acesso mantido até o fim do período pago.
- Se usar Pix Automático para recorrência: exibir a autorização e a forma de revogá-la.
**Prioridade:** P0 se houver assinatura no lançamento.

### 5.6 SAC e atendimento
**UI:** Configurações → **"Ajuda e atendimento"** com FAQ, chat ou formulário, opção de **falar com humano** (Decreto 13.135/2026) e protocolo de atendimento exibido. Links para Procon/consumidor.gov.br (P1).
**Prioridade:** P0 (canal de atendimento com protocolo). P1 (demais itens).

---

## 6. Pix (Banco Central)

**Requisito:**
- **Manual de Uso da Marca Pix** (BCB, v1.5 de 2024 e v1.6 divulgada pela IN BCB 632/2025): usar **apenas os arquivos originais** do logo, sem redesenhar, distorcer ou recolorir, respeitando área de proteção e tamanho mínimo. Descumprir pode levar à suspensão da aceitação (via contrato com o PSP).
- **Manual de Padrões para Iniciação do Pix** (BR Code/EMV, v2.10+): a cobrança imediata usa QR **dinâmico** com expiração definida na cobrança. O padrão de alguns PSPs é 24 h, mas a TRAMA pode e deve usar prazo curto, ex.: 15–30 min. O "Pix Copia e Cola" é o mesmo payload do QR em texto.
- A integração real é feita pelo PSP/gateway. O frontend só exibe o que vem do backend.

**Impacto na UI:**
- **Pagamento (ref. 08) → aba Pix**, com o componente `<PixCharge>`:
  - **QR Code** grande, com alto contraste (preto no branco, mesmo no tema escuro, com margem branca), gerado a partir do payload do backend.
  - Botão **"Copiar código Pix"** (copia e cola) com feedback "Código copiado". O código fica visível ou expansível para quem não usa o QR no mesmo celular. **No mobile, o copia e cola é a ação principal.**
  - **Valor**, **nome do recebedor** (razão social da TRAMA ou do PSP, que é o que aparece no app do banco; explique "Você verá *TRAMA Pagamentos LTDA* no seu banco") e **contagem regressiva** de expiração ("Expira em 14:59"). Ao expirar: "Código expirado · Gerar novo".
  - Instruções em 3 passos: abrir o app do banco → Pix → "Pagar com QR Code" ou "Pix Copia e Cola".
  - Status em tempo real (polling ou websocket): "Aguardando pagamento…" → "Pagamento aprovado" (ref. 09). Não peça comprovante manual.
  - Logo Pix oficial (arquivo do BCB) na opção de pagamento, seguindo o manual. Nome "Pix" com essa grafia (não "PIX").
  - Alerta antifraude: "A TRAMA nunca pede Pix por chat ou DM". Também no chat (ref. 11), detectando pedidos de Pix entre usuários (P1).
- **Studio → Ganhos → Saque via Pix (STU)**:
  - Cadastro da chave (CPF/CNPJ, e-mail, telefone, aleatória) com **validação e exibição do nome do titular retornado** ("Confirme: Maria S***** — CPF ***.456.789-**") antes de salvar. A chave deve ter a mesma titularidade da conta do criador.
  - Tela de saque: saldo disponível vs. a liberar (com motivo: janela de reembolso de 7 dias e chargebacks), valor mínimo, tarifas, prazo estimado, **comprovante** com ID da transação (E2E ID).
  - Histórico de saques com status (Solicitado, Processando, Pago, Falhou + motivo).
  - Informe de rendimentos anual para download (obrigação fiscal; P1 no lançamento, P0 no 1º ano fiscal).
**Prioridade:** P0 (QR + copia e cola + valor + recebedor + expiração + marca correta + confirmação de titular no saque).

---

## 7. Marco Civil da Internet, moderação, denúncias e direitos autorais

**Requisito:**
- **STF, Temas 533 e 987 (jun/2025; acórdão publicado em nov/2025)**: art. 19 parcialmente inconstitucional.
  - **Regra geral passa a ser o art. 21**: notificação extrajudicial pode gerar responsabilidade se a plataforma não agir em ilícitos.
  - **Crimes contra a honra**: continua exigindo ordem judicial (mas a plataforma pode remover se quiser). Réplicas de conteúdo já declarado ofensivo por decisão judicial devem ser removidas mediante notificação.
  - **Dever de cuidado** contra a circulação massiva de conteúdos gravíssimos (terrorismo, abuso infantil, incitação à violência, discriminação, violência contra a mulher, atos antidemocráticos etc.), com responsabilidade em caso de **falha sistêmica**.
  - **Anúncios e impulsionamentos pagos**: presunção relativa de culpa.
  - **Autorregulação obrigatória**: sistema de notificações, **devido processo** (o usuário afetado é avisado e pode contestar), **relatórios anuais de transparência** e canais de atendimento acessíveis.
- **Direitos autorais (Lei 9.610/1998)**: o art. 19 §2º do MCI remete a uma lei específica que ainda não existe. Na prática, adote **notice-and-takedown** com contranotificação. Conteúdo feito com IA pode reproduzir obras, personagens ou músicas protegidas.
- **Guarda de registros de acesso por 6 meses** (MCI art. 15): backend.

**Impacto na UI:**
- **Denunciar (ref. 10, SOC Denúncia)**, para episódio, novela, comentário, perfil, canal e mensagem de chat:
  - Motivos alinhados ao dever de cuidado: Abuso ou exploração de menores · Violência ou ameaça · Discurso de ódio ou discriminação · Terrorismo ou atos antidemocráticos · Violência contra a mulher · Nudez ou conteúdo sexual · Assédio ou bullying · Golpe ou fraude · **Deepfake ou uso de imagem/voz de pessoa real** · **Violação de direitos autorais** · Desinformação · Classificação indicativa errada · Spam · Outro.
  - Campo de descrição (contador, ex.: 0/500), timestamp do episódio (opcional) e anexo.
  - **Confirmação com número de protocolo** e acompanhamento em **Configurações → "Minhas denúncias"** (status: Recebida, Em análise, Ação tomada ou Sem violação), com notificação do resultado.
  - Denúncia disponível **sem login** para conteúdo público (formulário web), porque terceiros e vítimas podem não ter conta.
- **Formulário de direitos autorais** (página web dedicada): identificação do titular, obra original, URL ou ID do conteúdo, declaração de boa-fé e assinatura. Contranotificação disponível ao criador.
- **Devido processo, lado do criador ou usuário (Studio e perfil)**:
  - Notificação "Seu episódio foi removido/restrito" com **motivo, regra violada e trecho**, e o botão **"Contestar decisão"** (recurso) com status.
  - Status do episódio em "Gerenciar novela" (ref. 16): incluir **"Removido por denúncia"**, **"Em revisão"** e **"Restrito por idade"**, além de Publicada, Agendada e Rascunho.
  - Painel **"Status da conta"** (avisos, strikes e restrições de monetização).
- **Comentários e chat**: bloquear usuário, silenciar, filtro de palavras e "Denunciar mensagem". Para menores, DMs restritas (seção 2).
- **Anúncios e impulsionamentos** (se a TRAMA permitir que criadores impulsionem novelas): rótulo "Patrocinado", revisão prévia (presunção de culpa) e declaração de uso de IA.
- **Páginas legais**: Termos de Uso, **Diretrizes da Comunidade**, Política de Moderação e de Recursos, e **Relatório de Transparência** (link público; P1 no lançamento, anual).
**Prioridade:** P0 (denúncia completa com protocolo, notificação ao afetado com recurso, formulário de direitos autorais, diretrizes publicadas). P1 (relatório de transparência e painel de status da conta completo).

---

## 8. Acessibilidade (LBI e normas técnicas)

**Requisito:**
- **Lei Brasileira de Inclusão (Lei 13.146/2015), art. 63**: acessibilidade obrigatória em sites de empresas com sede ou representação no Brasil. O art. 67 trata de recursos de acessibilidade em serviços de radiodifusão de sons e imagens (legenda oculta, janela de Libras, audiodescrição).
- **ABNT NBR 17225:2025**, "Acessibilidade em conteúdo e aplicações web" (baseada em WCAG 2.2, níveis A/AA/AAA). É a referência técnica para o art. 63. ⚠ A regulamentação federal do art. 63 é cobrada pelo MPF e não foi confirmada.
- **VOD**: a Ancine ainda **não regula** o VOD. Não há regra vigente que obrigue legenda ou audiodescrição em streaming, mas o MPF tem ação pedindo normas, e o PL de VOD está em debate. A IN Ancine 165/2022 vale só para cinemas.

**Impacto na UI:**
- **Meta: WCAG 2.2 AA / NBR 17225**:
  - Contraste ≥ 4.5:1 (cuidado com o roxo `#7C3AED` sobre `#0B0D17` em texto pequeno; validar no Design System). Foco visível. Navegação por teclado no desktop. Alvos de toque ≥ 24×24 (recomendado 44).
  - Leitor de tela: rótulos em ícones (sino, busca, coração, `<AIBadge>`, `<RatingBadge>` com "Classificação: não recomendado para menores de 14 anos; violência"). Estados anunciados (aria-live) para "Código copiado", "Pagamento aprovado" e o timer do Pix (anunciado a cada minuto, não a cada segundo).
  - Respeitar `prefers-reduced-motion` (feed com swipe e autoplay). Autoplay com som desligado por padrão e controle de pausa.
  - Formulários com rótulo visível e erros descritivos (cadastro, pagamento, denúncia).
  - QR Pix acessível: o "copia e cola" é a alternativa textual obrigatória ao QR.
- **Player (ESP Player)**:
  - **Legendas (closed captions)** com liga/desliga e tamanho e estilo configuráveis. O pipeline de IA pode gerar a transcrição automaticamente, o que é barato para a TRAMA: **legenda padrão em todos os episódios** (P1 forte; tende a virar P0).
  - Trilha de **audiodescrição** (opcional por obra; P1) e seletor de faixa de áudio.
  - Controles do player acessíveis por teclado e leitor de tela, com velocidade de reprodução.
- **Studio, Publicar episódio**: upload ou geração de legenda (.vtt) e campo "Descrição do episódio" para leitores de tela. Texto alternativo nas capas (P1).
- **Página "Acessibilidade"** com declaração de conformidade e canal para relatar barreiras (P1).
**Prioridade:** P0 (WCAG AA no básico: contraste, rótulos, teclado, foco, alternativa ao QR). P1 (legendas em todos os episódios, audiodescrição, declaração).

---

## 9. Outros pontos que tocam o frontend

| Tema | Requisito | Impacto na UI | Prioridade |
|---|---|---|---|
| Lojas de apps (PWA hoje, nativo depois) | Apple/Google exigem a exclusão de conta dentro do app, classificação etária e política de privacidade | Já coberto (1.3, 3). Se a compra de conteúdo digital acontecer dentro de app nativo, ⚠ podem valer as regras de pagamento da loja | P1 |
| Direito de imagem e voz (CC art. 20) | Uso de pessoa real exige autorização | Declaração no Studio + motivo de denúncia (seção 4) | P0 |
| Contrato com criadores | Termos do Criador, divisão de receita e licença de conteúdo | Etapa 2 "Direitos" (ref. 14): aceite dos **Termos do Criador** + declaração de titularidade e licenças das ferramentas de IA usadas + versão registrada | P0 |
| Tributação de criadores | Emissão de informes e retenções conforme PF ou PJ | Ganhos: "Informe de rendimentos", campo PF/PJ | P1 |
| Segurança da conta | LGPD art. 46 | Opção de 2FA, aviso de login novo, sessões ativas em Configurações | P1 |

---

## 10. Mapa tela → requisitos (para os planos 03, 04 e 05)

| Tela (ref.) | Requisitos legais a incorporar |
|---|---|
| Splash e Onboarding (01–02) | Banner de cookies (web) e link para Termos/Privacidade |
| Cadastro / Login / Esqueceu senha (03) | Data de nascimento, aceite dos Termos (desmarcado), consentimentos opcionais separados, fluxo de menor (< 16) com responsável, `<AgeAssuranceFlow>` |
| Início / Descobrir (04–05) | `<RatingBadge>` e `<AIBadge>` nos cards, rótulo "Patrocinado", feed não perfilado para menores, filtro por faixa |
| Notificações (06) | Notificações de moderação (remoção ou recurso), resultado de denúncia, pedidos de compra de dependentes |
| Novela + Paywall (07) | Classificação + descritores, "Produzida com IA" + "Como foi feita", preço final claro, `<AgeGate>`, "Pedir ao responsável" |
| Pagamento (08) | Resumo completo, quem vende, parcelamento com total, aviso de reembolso em 7 dias, `<PixCharge>` (QR, copia e cola, recebedor, expiração, marca Pix) |
| Pagamento aprovado (09) | Nº do pedido, recibo e link para Minhas compras |
| Denunciar (10) | Lista de motivos ampliada (menores, deepfake, autoral), protocolo, acompanhamento, versão sem login |
| Chat com criador (11) | Denunciar e bloquear, alerta "nunca peça Pix por DM", rótulo de resposta por IA, DM restrita para menores, teaser com classificação |
| Minha lista (12) | Nada específico |
| Configurações (13) | Privacidade e dados (baixar dados, excluir conta, consentimentos, cookies, DPO), Minhas compras e reembolsos, Assinaturas e cancelamento, Supervisão familiar, Minhas denúncias, Status da conta, Ajuda/SAC com humano, Acessibilidade, Sobre (CNPJ), páginas legais |
| Studio: Comece a criar (14) | 18+ verificado, Termos do Criador, declaração de direitos, dados de recebimento mascarados, consentimento para biometria, confirmação de titular da chave Pix |
| Studio: Nova novela (15) | Flag IA obrigatório com elementos, autoclassificação guiada, declarações (sem pessoas reais, sem crianças reais e sem sexualização, não é propaganda política) |
| Studio: Gerenciar novela (16) | Status de moderação (Em revisão, Removido, Restrito) + "Contestar" |
| Studio: Ganhos / Saque (derivada) | Saldo disponível vs. retido (janela de 7 dias), comprovante E2E, histórico, informe de rendimentos |
| Player (derivada) | Classificação e selo de IA no início, legendas, audiodescrição, controles acessíveis, autoplay sem som, reduced-motion |

---

## 11. Checklist para o lançamento

### Obrigatório (P0)
- [ ] Termos de Uso, Política de Privacidade, Diretrizes da Comunidade, Termos de Compra e Termos do Criador publicados e linkados no cadastro, no pagamento e no Studio
- [ ] Aceite dos Termos com checkbox desmarcado. Consentimentos opcionais separados e revogáveis em Configurações
- [ ] Banner de cookies (web) com "Rejeitar" de mesmo destaque. Nada não essencial carrega antes do consentimento
- [ ] "Baixar meus dados" e "Excluir minha conta" self-service. Contato do Encarregado (DPO) visível
- [ ] CPF e chave Pix mascarados. Reautenticação para ver ou alterar. Consentimento destacado se houver biometria
- [ ] Data de nascimento no cadastro + `<AgeGate>` para conteúdo acima da faixa + arquitetura plugável de aferição de idade (método forte até 18/03/2027, ou já no lançamento, conforme o jurídico)
- [ ] Decisão de produto: **aceitar ou não menores de 16**. Se aceitar: vínculo com responsável + painel de Supervisão familiar (faixa, chat, compras com aprovação, tempo de uso, gastos) + padrões protetivos
- [ ] Sem publicidade perfilada para menores de 18. Rótulo "Patrocinado" em impulsionamentos
- [ ] Sem loot boxes nem mecânicas aleatórias pagas. Sem urgência falsa
- [ ] `<RatingBadge>` oficial (L/6/10/12/14/16/18) + descritores no card, na página e no player. Passo de autoclassificação obrigatório na Nova novela
- [ ] Selo `<AIBadge>` "Produzida com IA" no card, na página, no player e nos compartilhamentos. Flag e declarações obrigatórios no Studio (sem pessoa real sem autorização, sem menores reais, não é propaganda política)
- [ ] Identificação do fornecedor (razão social, CNPJ, endereço). "Quem vende" no checkout
- [ ] Preço final em R$ no paywall e no checkout. Resumo do que o usuário recebe. Parcelamento com total
- [ ] Tela de aprovação com nº do pedido + "Minhas compras" com recibos
- [ ] Reembolso self-service em até 7 dias (não assistido) + aviso pré-compra
- [ ] Se houver assinatura: informação de renovação e cancelamento em poucos toques, efeito imediato e comprovante
- [ ] Pix: QR dinâmico + "Copiar código Pix" + valor + nome do recebedor + contagem regressiva + "Gerar novo" + status automático. Logo oficial do BCB sem alteração. Grafia "Pix"
- [ ] Saque: confirmação do nome do titular da chave, saldo disponível vs. retido, comprovante com E2E ID, histórico
- [ ] Denúncia em todo tipo de conteúdo (episódio, comentário, perfil, chat) com motivos ampliados, protocolo, acompanhamento e versão sem login. Canal específico para violações contra crianças (remoção sem ordem judicial)
- [ ] Formulário de direitos autorais (notificação e contranotificação)
- [ ] Notificação ao criador ou usuário afetado por moderação, com motivo + botão "Contestar". Status de moderação no Gerenciar novela
- [ ] Canal de atendimento com protocolo e opção de atendimento humano
- [ ] Acessibilidade WCAG 2.2 AA / NBR 17225 no básico: contraste, rótulos ARIA, foco, teclado, formulários, alternativa textual ao QR, reduced-motion, autoplay sem som

### Recomendado (P1)
- [ ] Legendas em todos os episódios (geradas pelo pipeline) + estilo configurável. Audiodescrição opcional
- [ ] "Como foi feita" (ferramentas de IA, papel humano) + credenciais de conteúdo (C2PA)
- [ ] Relatório de transparência anual público + painel "Status da conta"
- [ ] Política de privacidade em linguagem para adolescentes
- [ ] Alertas antifraude ("a TRAMA nunca pede Pix por DM") e detecção de pedidos de Pix no chat
- [ ] Retenção de 24 h no primeiro saque após trocar a chave Pix. 2FA. Sessões ativas
- [ ] Lembretes de fim de teste e de renovação de assinatura
- [ ] Informe de rendimentos para criadores
- [ ] Página de Acessibilidade com canal de barreiras
- [ ] Monitorar: votação do PL 2338/2023 (rotulagem de IA), regulamento de direitos do titular da ANPD, regulamentação do art. 63 da LBI, PL de VOD (acessibilidade), Res. TSE para 2028

---

## Fontes

**ECA Digital e aferição de idade**
- ANPD, ECA Digital (EN): https://www.gov.br/anpd/pt-br/assuntos/eca-digital/eca-digital-english
- Agência Gov, sanção que fixa a vigência: https://agenciagov.ebc.com.br/noticias/202602/sancionado-projeto-que-fortalece-a-anpd-e-fixa-inicio-da-vigencia-do-eca-digital
- Senado, entrada em vigor: https://www12.senado.leg.br/noticias/materias/2026/03/17/eca-digital-para-protecao-on-line-de-criancas-e-adolescentes-entra-em-vigor
- Senado, o que cabe às empresas: https://www12.senado.leg.br/noticias/materias/2026/03/20/eca-digital-o-que-cabe-as-empresas-as-familias-e-ao-estado
- Agência Gov, regras do ECA Digital (ago/2026): https://agenciagov.ebc.com.br/noticias/202608/eca-digital-conheca-as-regras-de-protecao-de-criancas-e-adolescentes-no-ambiente-online
- MJ, Perguntas e respostas (30/07/2026): https://www.gov.br/mj/pt-br/assuntos/sua-protecao/sedigi/eca-digital/perguntas_respostas_eca_digital_30072026.pdf
- O Povo, jogos, publicidade e idade: https://www.opovo.com.br/noticias/brasil/2026/03/17/o-que-muda-com-a-nova-lei-de-protecao-a-criancas-na-internet.html
- MPMA, Guia informativo ECA Digital: https://www.mpma.mp.br/wp-content/uploads/2026/07/Guia_Informativo_ECA_Digital_web.pdf
- Monetização de conteúdo com crianças: https://www.tnh1.com.br/noticia/nid/pais-precisarao-de-autorizacao-judicial-para-monetizar-conteudo-com-filhos-nas-redes-decide-eca-digital/
- ANPD, Guia de aferição de idade: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@display-file/file
- Mattos Filho, guia de aferição e prazo: https://www.mattosfilho.com.br/unico/anpd-publica-guia-mecanismos/
- Mobile Time (09/12/2026): https://mobiletime.com.br/noticias/09/12/2026/anpd-guia-afericao-idade-2
- Computer Weekly, obrigações e penalidades: https://www.computerweekly.com/br/reportagen/ECA-Digital-obrigacoes-penalidades-e-o-que-muda-para-plataformas-digitais-no-Brasil

**LGPD e cookies**
- ANPD, Guia de cookies: https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/processo-guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf
- Mattos Filho, guia de cookies: https://www.mattosfilho.com.br/unico/anpd-guia-cookies-protecao-dados/
- ANPD, agenda regulatória (direitos do titular): https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1
- LGPD (texto): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm

**Classificação indicativa**
- Portaria MJSP 502/2021: https://www.gov.br/mj/pt-br/assuntos/seus-direitos/classificacao-1/paginas-classificacao-indicativa/Portaria502de23denovembrode2021.pdf
- Guia ClassInd audiovisual 2025 (nova faixa): https://www.gov.br/mj/pt-br/assuntos/seus-direitos/classificacao-1/classind-audio-visual-2025-vs-10-nova-faixa.pdf
- Agência Gov, nova faixa e ambiente digital: https://agenciagov.ebc.com.br/noticias/202510/mjsp-lanca-nova-faixa-etaria-e-amplia-regras-da-classificacao-indicativa-para-o-ambiente-digital
- Portaria MJSP 361/2023: https://www.lex.com.br/portaria-mjsp-no-361-de-27-de-abril-de-2023/
- Portaria MJSP 454/2023: https://www.lex.com.br/portaria-mjsp-no-454-de-13-de-setembro-de-2023/
- YouTube elevado para 16: https://www.congressoemfoco.com.br/noticia/118649/governo-eleva-classificacao-indicativa-do-youtube-de-14-para-16-anos

**IA**
- PL 2338/2023, tramitação: https://www25.senado.leg.br/web/atividade/materias/-/materia/157233
- CGI.br, nota técnica sobre o PL 2338 (mar/2026): https://www.cgi.br/media/docs/publicacoes/4/pt-br/20260305145405/Nota_Tecnica_PL_2338_Regulacao_IA.pdf
- Diário do Nordeste, projetos de IA no Congresso: https://diariodonordeste.verdesmares.com.br/pontopoder/projetos-sobre-ia-ganham-forca-no-congresso-saiba-o-que-especialistas-alertam-sobre-regulamentacao-1.3770587
- TSE, regras de IA nas eleições de 2026: https://www.tse.jus.br/comunicacao/noticias/2026/Marco/tse-aprova-calendario-eleitoral-e-regulamenta-uso-de-ia-nas-eleicoes-2026
- TSE, resolução de propaganda: https://www.tse.jus.br/eleicoes/eleicoes-2026-content/normas-e-documentacoes/arquivos-2026/resolucao-e-voto-propaganda
- Migalhas, o que o TSE autoriza ou proíbe: https://www.migalhas.com.br/quentes/455672/ia-nas-campanhas-eleitorais-2026-veja-o-que-tse-autoriza-ou-proibe

**Consumidor**
- Decreto 13.135/2026 (SAC): https://www.planalto.gov.br/ccivil_03/_Ato2023-2026/2026/decreto/d13135.htm
- Mercado & Consumo, novas regras do SAC: https://mercadoeconsumo.com.br/30/10/2026/direitos-do-consumidor/novas-regras-do-sac-o-que-muda-e-quais-empresas-precisam-se-adaptar/?noamp=mobile
- Decreto 7.962/2013 (comércio eletrônico): https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm
- CDC: https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm
- ConJur, arrependimento em serviços digitais: https://www.conjur.com.br/2024-out-16/necessidade-de-repensar-o-direito-de-arrependimento-previsto-no-cdc//?print=1
- ConJur, nem toda compra está sujeita ao arrependimento: https://www.conjur.com.br/?p=478461

**Pix**
- BCB, Manual de uso da marca Pix: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/I_manual_uso_marca_pix.pdf
- BCB, Manual de Padrões para Iniciação do Pix: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf
- BCB, Requisitos mínimos de experiência do usuário: https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/versoes_futuras/IV_RequisitosMinimosparaExperienciadoUsuario-versao7-4.pdf
- IN BCB 632/2025 (marca, v1.6): https://www.normasbrasil.com.br/norma/instrucao-normativa-632-2025_479305.html

**Marco Civil e STF**
- STF, parâmetros de responsabilização: https://noticias.stf.jus.br/postsnoticias/stf-define-parametros-para-responsabilizacao-de-plataformas-/
- STF, tese (PDF): https://noticias.stf.jus.br/wp-content/uploads/2026/06/MCI_tese.pdf
- Machado Meyer, mudança de regime: https://www.machadomeyer.com.br/inteligencia-juridica/direito-digital-e-protecao-de-dados/stf-muda-regime-de-responsabilizacao-das-plataformas
- Teletime, publicação do acórdão: https://teletime.com.br/06/11/2025/stf-publica-decisao-sobre-o-art-19-do-marco-civil-da-internet/
- Artigo 19, nota técnica: https://artigo19.org/wp-content/blogs.dir/24/files/2025/08/Nota-Tecnica-MCI-A19-final.pdf
- Marco Civil (texto): https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm

**Acessibilidade**
- ABNT NBR 17225 (cópia na Câmara): https://www2.camara.leg.br/a-camara/estruturaadm/gestao-na-camara-dos-deputados/responsabilidade-social-e-ambiental/acessibilidade/pdfs/ABNTNBR17225AcessibilidadeDigitalparaWeb.pdf
- Agência Gov, NBR 17225: https://agenciagov.ebc.com.br/noticias/202503/com-apoio-do-governo-federal-nova-norma-tecnica-da-abnt-e-instituida-para-impulsionar-acessibilidade-digital-no-brasil
- MPF, regulamentação do art. 63 da LBI: https://www.mpf.mp.br/o-mpf/unidades/pr-sp/noticias/mpf-recomenda-regulamentacao-de-trecho-da-lei-brasileira-de-inclusao-sobre-acessibilidade-na-internet
- Ancine, acessibilidade (VOD fora do escopo): https://www.gov.br/ancine/pt-br/acesso-a-informacao/perguntas-frequentes1/acessibilidade
- LBI (texto): https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm

> ⚠ Fontes secundárias divergem em detalhes (números de decreto, datas, se loot box é "proibida" ou "restrita", e a cor da faixa 6). Confirmar no texto oficial antes da versão final.
