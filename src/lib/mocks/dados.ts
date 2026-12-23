// Dados de teste. Trocar por chamadas ao backend quando ele existir.
// Preços em centavos. Imagens: recortes dos modelos de tela em /public/img.

export type Classificacao = "L" | "6" | "10" | "12" | "14" | "16" | "18";

export type Novela = {
  slug: string;
  titulo: string;
  sinopse: string;
  genero: "Humor" | "Drama" | "Fantasia" | "Surreal" | "Comédia";
  tags: string[];
  classificacao: Classificacao;
  criador: { handle: string; nome: string; avatar: string; verificado: boolean };
  capa: string; // vertical/quadrada
  wide: string; // horizontal
  episodios: number;
  gratis: number;
  precoEpisodioCentavos: number;
  precoTemporadaCentavos: number;
  titulosEpisodios: string[];
  visualizacoes: number;
  emAlta: boolean;
};

const universo = { handle: "universodafeira", nome: "Universo da Feira", avatar: "/img/avatar-feira.jpg", verificado: true };
const pomba = { handle: "bardozepomba", nome: "Bar do Zé Pomba", avatar: "/img/avatar-pomba.jpg", verificado: false };

export const novelas: Novela[] = [
  {
    slug: "confusao-na-feira",
    titulo: "Confusão na Feira",
    sinopse: "O dia a dia caótico da feira com Zé Limão, clientes e muita confusão! As confusões do feirante Zé Limão e dos clientes mais animados da feira do bairro.",
    genero: "Humor",
    tags: ["Comédia", "Microdrama", "Episódios curtos"],
    classificacao: "12",
    criador: universo,
    capa: "/img/capa-feira.jpg",
    wide: "/img/feira-wide.jpg",
    episodios: 32,
    gratis: 3,
    precoEpisodioCentavos: 290,
    precoTemporadaCentavos: 1490,
    titulosEpisodios: ["A feira abriu", "A cliente misteriosa", "O preço da discórdia", "A invasão do fiscal", "O freguês sumiu", "Troco em dobro", "A balança emperrou", "O troco errado", "O cliente voltou", "O sumiço da balança"],
    visualizacoes: 124500,
    emAlta: true,
  },
  {
    slug: "a-familia-caju",
    titulo: "A Família Caju",
    sinopse: "As confusões e aventuras da família mais casca-grossa do bairro!",
    genero: "Humor",
    tags: ["Comédia", "Família", "Episódios curtos"],
    classificacao: "10",
    criador: { handle: "familiacaju", nome: "A Família Caju", avatar: "/img/caju-notif.jpg", verificado: false },
    capa: "/img/caju-wide.jpg",
    wide: "/img/caju-wide.jpg",
    episodios: 48,
    gratis: 3,
    precoEpisodioCentavos: 290,
    precoTemporadaCentavos: 1490,
    titulosEpisodios: ["O almoço de domingo", "A visita inesperada", "O vizinho curioso"],
    visualizacoes: 98200,
    emAlta: true,
  },
  {
    slug: "bar-do-ze-pomba",
    titulo: "Bar do Zé Pomba",
    sinopse: "Resenha, fofoca e muita confusão no bar mais famoso da vila!",
    genero: "Humor",
    tags: ["Comédia", "Bar", "Episódios curtos"],
    classificacao: "14",
    criador: pomba,
    capa: "/img/pomba-wide.jpg",
    wide: "/img/pomba-wide.jpg",
    episodios: 56,
    gratis: 3,
    precoEpisodioCentavos: 290,
    precoTemporadaCentavos: 1490,
    titulosEpisodios: ["A rodada da casa", "A conta não fecha", "O novo garçom"],
    visualizacoes: 76900,
    emAlta: true,
  },
  {
    slug: "drama-no-mercadinho",
    titulo: "Drama no Mercadinho",
    sinopse: "No mercadinho do bairro, a atendente Abacate comanda o caixa, mas todo dia é um novo barraco: clientes exagerados, promoções malucas, entregas atrasadas e muita confusão no corredor.",
    genero: "Comédia",
    tags: ["Comédia", "Cotidiano", "Série de episódios"],
    classificacao: "12",
    criador: universo,
    capa: "/img/capa-mercadinho.jpg",
    wide: "/img/capa-mercadinho.jpg",
    episodios: 12,
    gratis: 3,
    precoEpisodioCentavos: 290,
    precoTemporadaCentavos: 1190,
    titulosEpisodios: ["Promoção relâmpago", "Fila preferencial", "Troco em moedas"],
    visualizacoes: 31000,
    emAlta: false,
  },
];

export const filtrosGenero = ["Todos", "Humor", "Drama", "Fantasia", "Surreal"] as const;

export const categorias = [
  { nome: "Comédia", img: "/img/cat-comedia.jpg" },
  { nome: "Drama", img: "/img/cat-drama.jpg" },
  { nome: "Ficção", img: "/img/cat-ficcao.jpg" },
  { nome: "Aventura", img: "/img/cat-aventura.jpg" },
];

export function achaNovela(slug: string) {
  return novelas.find((n) => n.slug === slug);
}

export function tituloEpisodio(n: Novela, ep: number) {
  return n.titulosEpisodios[ep - 1] ?? `Episódio ${ep}`;
}

export function formataReais(centavos: number) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formataNumero(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(".", ",")} mi`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(".", ",")} mil`;
  return String(n);
}

export const pad2 = (n: number) => String(n).padStart(2, "0");
