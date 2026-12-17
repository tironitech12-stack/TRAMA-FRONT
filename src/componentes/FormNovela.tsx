"use client";

import Image from "next/image";
import { useState } from "react";
import { FileText, ImageIcon, Sparkles } from "lucide-react";
import { AvisoDireitos, Botao, Campo, classeInput } from "@/componentes/ui";

const sel = `${classeInput} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' fill='none' stroke='%23fff' stroke-width='2'%3E%3Cpath d='M4 7l6 6 6-6'/%3E%3C/svg%3E")] bg-[length:20px] bg-[right_14px_center] bg-no-repeat`;

export function FormNovela() {
  const [sinopse, setSinopse] = useState("No mercadinho do bairro, a atendente Abacate comanda o caixa, mas todo dia é um novo barraco: clientes exagerados, promoções malucas, entregas atrasadas e muita confusão no corredor. Uma comédia serializada cheia de situações do dia a dia brasileiro.");
  const [ia, setIa] = useState(true);
  const [feito, setFeito] = useState<null | "criada" | "rascunho">(null);

  if (feito)
    return (
      <div role="status" className="px-4 py-12 text-center">
        <h2 className="text-[28px] font-extrabold">{feito === "criada" ? "Novela criada!" : "Rascunho salvo"}</h2>
        <p className="mt-2 text-muted">Simulação: em breve isso grava no backend.</p>
        <Botao href="/studio/novelas/confusao-na-feira" className="mt-6">Ver minhas novelas</Botao>
      </div>
    );

  return (
    <form onSubmit={(e) => { e.preventDefault(); setFeito("criada"); }} className="grid gap-5 px-4 pb-8 pt-4">
      <div className="grid grid-cols-[38%_1fr] gap-4">
        <div>
          <Image src="/img/capa-mercadinho.jpg" alt="Capa da novela Drama no Mercadinho" width={286} height={410} className="aspect-[3/4] w-full rounded-2xl border border-border object-cover" />
          <button type="button" className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-brand text-[16px] font-semibold text-[#b79cff]"><ImageIcon size={20} /> Alterar capa</button>
        </div>
        <div className="grid content-start gap-3">
          <Campo id="titulo" rotulo="Título da novela"><input id="titulo" defaultValue="Drama no Mercadinho" className={classeInput} /></Campo>
          <Campo id="genero" rotulo="Gênero"><select id="genero" defaultValue="Comédia" className={sel}><option>Comédia</option><option>Drama</option><option>Ficção</option><option>Aventura</option></select></Campo>
          <Campo id="idade" rotulo="Classificação indicativa"><select id="idade" defaultValue="12 anos" className={sel}><option>Livre</option><option>10 anos</option><option>12 anos</option><option>14 anos</option><option>16 anos</option><option>18 anos</option></select></Campo>
          <Campo id="idioma" rotulo="Idioma"><select id="idioma" className={sel}><option>Português (Brasil)</option></select></Campo>
        </div>
      </div>
      <Campo id="sinopse" rotulo="Sinopse">
        <div className="relative">
          <textarea id="sinopse" maxLength={500} value={sinopse} onChange={(e) => setSinopse(e.target.value)} className="h-40 w-full resize-none rounded-xl border border-border bg-transparent p-4 pb-8 text-[17px]" />
          <span className="absolute bottom-2 right-3 text-[14px] text-muted">{sinopse.length}/500</span>
        </div>
      </Campo>
      <div className="flex items-center gap-3">
        <Sparkles className="text-brand" size={30} />
        <div className="flex-1">
          <p id="ia-t" className="text-[18px] font-semibold">Produzida com IA</p>
          <p className="text-[14px] text-muted">Esta novela é criada com o apoio de inteligência artificial.</p>
        </div>
        <button type="button" role="switch" aria-checked={ia} aria-labelledby="ia-t" onClick={() => setIa(!ia)} className={`relative h-9 w-16 shrink-0 rounded-full transition-colors ${ia ? "bg-brand" : "bg-border"}`}>
          <span className={`absolute top-1 size-7 rounded-full bg-white transition-all ${ia ? "left-8" : "left-1"}`} />
        </button>
      </div>
      <Campo id="formato" rotulo="Formato"><select id="formato" className={sel}><option>Série de episódios</option><option>Filme curto</option></select></Campo>
      <AvisoDireitos>
        <p className="font-bold">Declaração de direitos</p>
        <p>Ao criar a novela, você declara que possui os direitos sobre a história, os personagens e os demais elementos da obra, ou que tem autorização para usá-los na TRAMA.</p>
      </AvisoDireitos>
      <Botao type="submit">Criar novela</Botao>
      <Botao type="button" variante="contorno" onClick={() => setFeito("rascunho")}>Salvar rascunho</Botao>
    </form>
  );
}
