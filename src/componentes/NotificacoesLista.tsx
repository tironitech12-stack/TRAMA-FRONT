"use client";

import Image from "next/image";
import { useState } from "react";
import { Bell, CreditCard, Film, MessageCircle, PlayCircle, UserPlus } from "lucide-react";

type Tipo = "novela" | "interacao";
const itens: { grupo: string; tipo: Tipo; Icone: typeof Bell; img: string; avatar?: boolean; titulo: React.ReactNode; texto?: string; hora: string; novo?: boolean }[] = [
  { grupo: "Hoje", tipo: "novela", Icone: PlayCircle, img: "/img/feira-wide.jpg", titulo: <b>Confusão na Feira</b>, texto: "O episódio 09 já está disponível!", hora: "Hoje, 14:32", novo: true },
  { grupo: "Hoje", tipo: "interacao", Icone: MessageCircle, img: "/img/avatar-feira.jpg", titulo: <><b>Universo da Feira</b> respondeu seu comentário</>, texto: "“Zé Limão sempre se enrola! 😂”", hora: "Hoje, 11:07", novo: true },
  { grupo: "Hoje", tipo: "novela", Icone: Film, img: "/img/caju-notif.jpg", titulo: <><b>A Família Caju</b> publicou um trailer</>, hora: "Hoje, 09:18", novo: true },
  { grupo: "Ontem", tipo: "interacao", Icone: UserPlus, img: "/img/avatar-pomba.jpg", avatar: true, titulo: <><b>Bar do Zé Pomba</b> começou a seguir você</>, hora: "Ontem, 20:41" },
  { grupo: "Ontem", tipo: "novela", Icone: Bell, img: "/img/capa-mercadinho.jpg", titulo: <>Lembrete: seu episódio salvo de <b>Drama no Mercadinho</b> está te esperando!</>, hora: "Ontem, 16:20" },
  { grupo: "Ontem", tipo: "interacao", Icone: CreditCard, img: "/img/capa-feira.jpg", titulo: <b>Compra confirmada!</b>, texto: "Você adquiriu o Pacote Premium TRAMA.", hora: "Ontem, 10:03" },
];

export function NotificacoesLista() {
  const [aba, setAba] = useState<"Todas" | "Novelas" | "Interações">("Todas");
  const filtrados = itens.filter((i) => aba === "Todas" || (aba === "Novelas" ? i.tipo === "novela" : i.tipo === "interacao"));
  const grupos = [...new Set(filtrados.map((i) => i.grupo))];
  return (
    <>
      <div role="tablist" aria-label="Filtrar notificações" className="mx-4 mt-3 grid grid-cols-3 overflow-hidden rounded-2xl border border-border">
        {(["Todas", "Novelas", "Interações"] as const).map((a) => (
          <button key={a} role="tab" aria-selected={aba === a} onClick={() => setAba(a)} className={`min-h-12 text-[18px] font-semibold ${aba === a ? "bg-brand text-white" : "text-text"}`}>{a}</button>
        ))}
      </div>
      {grupos.map((g) => (
        <section key={g} aria-label={g} className="mt-4">
          <h2 className="px-4 text-[26px] font-bold">{g}</h2>
          <ul className="mt-2 grid gap-2 px-4">
            {filtrados.filter((i) => i.grupo === g).map((i, k) => (
              <li key={k} className="flex items-center gap-3 overflow-hidden rounded-2xl border border-border bg-surface p-2">
                <Image src={i.img} alt="" width={160} height={120} className={`h-[84px] shrink-0 object-cover ${i.avatar ? "w-[84px] rounded-full" : "w-[110px] rounded-xl"}`} />
                <i.Icone size={26} className="shrink-0 text-[#a78bfa]" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] leading-5">{i.titulo}</p>
                  {i.texto && <p className="text-[14px] leading-5">{i.texto}</p>}
                  <p className="mt-1 text-[13px] text-muted">{i.hora}</p>
                </div>
                {i.novo && <span className="mr-1 size-3 shrink-0 rounded-full bg-brand" aria-label="Não lida" />}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
