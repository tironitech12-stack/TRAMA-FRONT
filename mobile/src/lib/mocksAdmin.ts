// Dados de teste do painel do criador e da administração. Trocar pelo back-end depois.
export const episodiosStudio = [
  { n: "01", t: "A feira abriu", img: "ep01.jpg", d: "02:14", st: "pub", v: "124,5 mil visualizações" },
  { n: "02", t: "A cliente misteriosa", img: "ep02.jpg", d: "02:36", st: "pub", v: "98,2 mil visualizações" },
  { n: "08", t: "O troco errado", img: "ep08.jpg", d: "02:48", st: "pub", v: "76,9 mil visualizações" },
  { n: "09", t: "O cliente voltou", img: "ep09.jpg", d: "02:50", st: "agenda", v: "Agendado para 02 de fev, 19:00" },
  { n: "10", t: "O sumiço da balança", img: "ep10.jpg", d: "03:11", st: "rasc", v: "—" },
] as const;

export const denuncias = [
  { id: "D-1042", alvo: "Confusão na Feira • Ep. 04", motivo: "Conteúdo impróprio", por: "ana@exemplo.com", data: "Hoje, 10:12" },
  { id: "D-1041", alvo: "Bar do Zé Pomba • Ep. 11", motivo: "Violência", por: "joao@exemplo.com", data: "Ontem, 21:40" },
  { id: "D-1039", alvo: "A Família Caju • Ep. 02", motivo: "Direitos autorais", por: "maria@exemplo.com", data: "Ontem, 15:03" },
];

export const criadoresPendentes = [
  { id: "C-77", nome: "Estúdio Abacate", handle: "estudioabacate", doc: "CNPJ 12.345.678/0001-90", enviado: "Hoje, 09:00" },
  { id: "C-76", nome: "Zé do Pastel", handle: "zedopastel", doc: "CPF •••.456.789-••", enviado: "Ontem, 18:22" },
];

export const usuarios = [
  { id: "U-1", nome: "Ana Souza", email: "ana@exemplo.com", papel: "Espectador", status: "Ativo" },
  { id: "U-2", nome: "Universo da Feira", email: "feira@exemplo.com", papel: "Criador", status: "Ativo" },
  { id: "U-3", nome: "Bar do Zé Pomba", email: "pomba@exemplo.com", papel: "Criador", status: "Ativo" },
  { id: "U-4", nome: "Carlos Lima", email: "carlos@exemplo.com", papel: "Espectador", status: "Suspenso" },
];

export const financeiro = {
  receitaMes: 4821090, repassesPendentes: 1320050, reembolsos: 28700,
  repasses: [
    { criador: "Universo da Feira", valor: 184230, status: "Pendente" },
    { criador: "A Família Caju", valor: 96120, status: "Pago" },
    { criador: "Bar do Zé Pomba", valor: 52790, status: "Pendente" },
  ],
};
