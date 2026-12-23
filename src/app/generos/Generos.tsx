"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, Check } from "lucide-react";
import { Logo } from "@/componentes/ui";
import { Aviso } from "@/componentes/formulario";
import { EstadoErro, Skeleton } from "@/componentes/estados";
import {
  aplicaSessao,
  caminhoSeguro,
  canaisSugeridosQuery,
  generosQuery,
  salvarGeneros,
  seguirCanal,
} from "@/lib/api/conta";

const MINIMO = 3;
const artes: Record<string, string> = {
  comedia: "/img/cat-comedia.jpg",
  drama: "/img/cat-drama.jpg",
  ficcao: "/img/cat-ficcao.jpg",
  aventura: "/img/cat-aventura.jpg",
};

/** ESP-08 — Gêneros favoritos (passo 1) e criadores sugeridos (passo 2, ?passo=2). */
export function Generos() {
  const params = useSearchParams();
  const router = useRouter();
  const next = caminhoSeguro(params.get("next")) ?? "/";
  const passo2 = params.get("passo") === "2";
  const escolhidos = params.get("g")?.split(",").filter(Boolean) ?? [];

  const concluir = () => router.replace(next);

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="relative flex min-h-14 items-center justify-center px-4">
        <Logo className="text-[28px]" />
        <button
          type={passo2 ? "button" : "submit"}
          onClick={passo2 ? concluir : undefined}
          form={passo2 ? undefined : "pular-generos"}
          className="absolute right-3 flex min-h-11 items-center px-2 text-[15px] font-semibold"
        >
          Pular
        </button>
      </header>
      <p className="px-5 text-caption text-text-secondary" aria-live="polite">
        Passo {passo2 ? 2 : 1} de 2
      </p>
      {passo2 ? (
        <PassoCriadores genreIds={escolhidos} aoConcluir={concluir} />
      ) : (
        <PassoGeneros
          aoSalvar={(ids) => {
            const q = new URLSearchParams({ passo: "2", g: ids.join(",") });
            if (params.get("next")) q.set("next", next);
            router.push(`/generos?${q}`);
          }}
          aoPular={concluir}
        />
      )}
    </main>
  );
}

function PassoGeneros({ aoSalvar, aoPular }: { aoSalvar: (ids: string[]) => void; aoPular: () => void }) {
  const qc = useQueryClient();
  const generos = useQuery(generosQuery());
  const [sel, setSel] = useState<string[]>([]);
  const salvar = useMutation({
    mutationFn: salvarGeneros,
    onSuccess: (me, ids) => {
      aplicaSessao(qc, me);
      if (ids.length === 0) aoPular();
      else aoSalvar(ids);
    },
  });

  const alterna = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const faltam = MINIMO - sel.length;

  return (
    <>
      {/* "Pular" do cabeçalho: marca genresChosen sem gêneros. */}
      <form id="pular-generos" onSubmit={(e) => (e.preventDefault(), salvar.mutate([]))} hidden />
      <div className="flex-1 px-5 pb-32">
        <h1 className="mt-2 text-h1 font-extrabold">O que você curte assistir?</h1>
        <p className="mt-1 text-text-secondary">Escolha pelo menos 3 gêneros. Dá para mudar depois.</p>

        {generos.isPending ? (
          <div className="mt-6 grid grid-cols-2 gap-3">
            {Array.from({ length: 8 }, (_, i) => (
              <Skeleton key={i} className="h-24 rounded-md" />
            ))}
          </div>
        ) : generos.isError ? (
          <EstadoErro aoTentar={() => generos.refetch()} />
        ) : (
          <div role="group" aria-label="Gêneros" className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
            {generos.data.items.map((g) => {
              const marcado = sel.includes(g.id);
              const arte = artes[g.slug];
              return (
                <button
                  key={g.id}
                  type="button"
                  role="checkbox"
                  aria-checked={marcado}
                  onClick={() => alterna(g.id)}
                  className={`relative h-24 overflow-hidden rounded-md border-2 text-left ${
                    marcado ? "border-brand-text" : "border-transparent"
                  } bg-gradient-to-br from-surface-3 to-surface`}
                >
                  {arte && <Image src={arte} alt="" fill sizes="200px" className="object-cover opacity-80" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                  <span className="absolute bottom-2 left-3 font-display text-[17px] font-bold">{g.name}</span>
                  {marcado && (
                    <span className="absolute right-2 top-2 flex size-6 items-center justify-center rounded-full bg-brand">
                      <Check size={16} aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {salvar.isError && (
          <div className="mt-4">
            <Aviso>Não conseguimos salvar agora. Tente de novo.</Aviso>
          </div>
        )}
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-bg/95 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-[480px] items-center gap-4">
          <p className="text-caption text-text-secondary" aria-live="polite">
            {sel.length} {sel.length === 1 ? "selecionado" : "selecionados"}
            {faltam > 0 && <span className="block">Falta{faltam > 1 ? "m" : ""} {faltam}</span>}
          </p>
          <button
            type="button"
            disabled={faltam > 0 || salvar.isPending}
            onClick={() => salvar.mutate(sel)}
            className="inline-flex min-h-13 flex-1 items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover disabled:opacity-50"
          >
            {salvar.isPending ? "Salvando…" : "Continuar"}
          </button>
        </div>
      </div>
    </>
  );
}

function PassoCriadores({ genreIds, aoConcluir }: { genreIds: string[]; aoConcluir: () => void }) {
  const canais = useQuery(canaisSugeridosQuery(genreIds));
  const [seguidos, setSeguidos] = useState<string[]>([]);
  const seguir = useMutation({
    mutationFn: seguirCanal,
    onMutate: (id) => setSeguidos((s) => [...s, id]),
    onError: (_e, id) => setSeguidos((s) => s.filter((x) => x !== id)),
  });

  return (
    <div className="flex-1 px-5 pb-10">
      <h1 className="mt-2 text-h1 font-extrabold">Siga alguns criadores</h1>
      <p className="mt-1 text-text-secondary">Você vê os episódios novos deles primeiro.</p>
      {canais.isPending ? (
        <div className="mt-6 grid gap-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-16 rounded-md" />
          ))}
        </div>
      ) : canais.isError ? (
        <EstadoErro aoTentar={() => canais.refetch()} />
      ) : canais.data.items.length === 0 ? (
        <p className="mt-6 text-text-secondary">Ainda não temos sugestões para esses gêneros.</p>
      ) : (
        <ul className="mt-6 grid gap-2">
          {canais.data.items.map((c) => {
            const segue = seguidos.includes(c.id);
            return (
              <li key={c.id} className="flex items-center gap-3 rounded-md bg-surface p-3">
                {c.avatar ? (
                  <Image src={c.avatar.url} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                ) : (
                  <span className="size-12 rounded-full bg-surface-3" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate font-semibold">
                    {c.name}
                    {c.isVerified && <BadgeCheck size={16} className="shrink-0 text-brand-text" aria-label="Verificado" />}
                  </p>
                  <p className="text-caption text-text-secondary">
                    {c.novelaCount} {c.novelaCount === 1 ? "novela" : "novelas"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={segue}
                  disabled={segue}
                  onClick={() => seguir.mutate(c.id)}
                  className={`min-h-11 rounded-full px-4 text-[15px] font-semibold ${
                    segue ? "border border-border-strong text-text-secondary" : "bg-brand text-brand-fg"
                  }`}
                >
                  {segue ? "Seguindo" : "Seguir"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <button
        type="button"
        onClick={aoConcluir}
        className="mt-8 inline-flex min-h-13 w-full items-center justify-center rounded-md bg-brand font-display text-[17px] font-bold text-brand-fg hover:bg-brand-hover"
      >
        Concluir
      </button>
    </div>
  );
}
