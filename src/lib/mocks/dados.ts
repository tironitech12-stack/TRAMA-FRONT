// Dados de teste. Trocar por chamadas ao backend quando ele existir (ver docs/plano/02-arquitetura.md).
// Preços em centavos. Cores das capas são provisórias (⚑ conferir com os modelos).

export type Classificacao = "L" | "10" | "12" | "14" | "16" | "18";

export type Novela = {
  slug: string;
  titulo: string;
  sinopse: string;
  genero: string;
  classificacao: Classificacao;
  criador: { handle: string; nome: string };
  cores: [string, string];
  episodios: number; // total publicado
  gratis: number; // episódios grátis
  precoEpisodioCentavos: number;
  precoRestantesCentavos: number;
  seguidores: number;
  visualizacoes: number;
  emAlta: boolean;
  nova: boolean;
  elenco: { nome: string; papel: string }[];
};

export const novelas: Novela[] = [
  {
    slug: "herdeira-de-mentira",
    titulo: "Herdeira de Mentira",
    sinopse:
      "Uma garçonete é confundida com a herdeira desaparecida de uma família milionária. Aceitar a farsa muda tudo, mas alguém na mansão sabe a verdade.",
    genero: "Romance",
    classificacao: "14",
    criador: { handle: "luzdacena", nome: "Luz da Cena" },
    cores: ["#e11d74", "#4c1d95"],
    episodios: 24,
    gratis: 4,
    precoEpisodioCentavos: 290,
    precoRestantesCentavos: 1490,
    seguidores: 18400,
    visualizacoes: 920000,
    emAlta: true,
    nova: false,
    elenco: [
      { nome: "Marina", papel: "A falsa herdeira" },
      { nome: "Dom Aurélio", papel: "Patriarca da família" },
      { nome: "Caio", papel: "O motorista que desconfia" },
    ],
  },
  {
    slug: "noite-de-vinganca",
    titulo: "Noite de Vingança",
    sinopse:
      "Depois de perder tudo em um golpe, ela volta à cidade com outro nome. Cada episódio revela um passo do plano.",
    genero: "Drama",
    classificacao: "16",
    criador: { handle: "roteiro-sombra", nome: "Roteiro Sombra" },
    cores: ["#7c5cff", "#0f172a"],
    episodios: 18,
    gratis: 3,
    precoEpisodioCentavos: 290,
    precoRestantesCentavos: 1490,
    seguidores: 9800,
    visualizacoes: 540000,
    emAlta: true,
    nova: false,
    elenco: [
      { nome: "Helena", papel: "Quem volta para se vingar" },
      { nome: "Rogério", papel: "O sócio traidor" },
    ],
  },
  {
    slug: "casamento-por-contrato",
    titulo: "Casamento por Contrato",
    sinopse:
      "Um acordo de seis meses entre dois desconhecidos que precisam parecer apaixonados. O problema é que o contrato não previa sentimentos.",
    genero: "Romance",
    classificacao: "12",
    criador: { handle: "luzdacena", nome: "Luz da Cena" },
    cores: ["#f59e0b", "#be123c"],
    episodios: 30,
    gratis: 5,
    precoEpisodioCentavos: 290,
    precoRestantesCentavos: 1490,
    seguidores: 18400,
    visualizacoes: 1300000,
    emAlta: true,
    nova: false,
    elenco: [
      { nome: "Bia", papel: "A noiva do contrato" },
      { nome: "Theo", papel: "O noivo relutante" },
    ],
  },
  {
    slug: "o-ultimo-trem",
    titulo: "O Último Trem",
    sinopse:
      "Seis passageiros, uma noite e um segredo que um deles não vai deixar chegar à última estação.",
    genero: "Suspense",
    classificacao: "16",
    criador: { handle: "roteiro-sombra", nome: "Roteiro Sombra" },
    cores: ["#0ea5e9", "#111827"],
    episodios: 12,
    gratis: 3,
    precoEpisodioCentavos: 290,
    precoRestantesCentavos: 1190,
    seguidores: 9800,
    visualizacoes: 310000,
    emAlta: false,
    nova: true,
    elenco: [
      { nome: "Inspetora Vera", papel: "Investigadora em viagem" },
      { nome: "Gilberto", papel: "O passageiro nervoso" },
    ],
  },
  {
    slug: "filha-do-delegado",
    titulo: "Filha do Delegado",
    sinopse:
      "Ela cresceu protegida pelo sobrenome. Agora precisa decidir se denuncia o próprio pai.",
    genero: "Drama",
    classificacao: "14",
    criador: { handle: "vozes-do-sertao", nome: "Vozes do Sertão" },
    cores: ["#22c55e", "#064e3b"],
    episodios: 20,
    gratis: 4,
    precoEpisodioCentavos: 290,
    precoRestantesCentavos: 1390,
    seguidores: 5200,
    visualizacoes: 210000,
    emAlta: false,
    nova: true,
    elenco: [{ nome: "Aline", papel: "A filha" }],
  },
  {
    slug: "amor-em-segundo-plano",
    titulo: "Amor em Segundo Plano",
    sinopse:
      "Dois figurantes de novela se apaixonam fora de cena, no meio das gravações mais caóticas da TV.",
    genero: "Comédia",
    classificacao: "L",
    criador: { handle: "vozes-do-sertao", nome: "Vozes do Sertão" },
    cores: ["#f472b6", "#7c2d12"],
    episodios: 16,
    gratis: 6,
    precoEpisodioCentavos: 190,
    precoRestantesCentavos: 990,
    seguidores: 5200,
    visualizacoes: 150000,
    emAlta: false,
    nova: true,
    elenco: [
      { nome: "Duda", papel: "Figurante sonhadora" },
      { nome: "Léo", papel: "Ator de ponta de estoque" },
    ],
  },
];

export const generos = ["Romance", "Drama", "Suspense", "Comédia"];

export function achaNovela(slug: string) {
  return novelas.find((n) => n.slug === slug);
}

export function formataReais(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formataNumero(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(".", ",")} mil`;
  return String(n);
}

export const PREMIUM_MES_CENTAVOS = 1990;
export const PREMIUM_ANO_CENTAVOS = 19900;
