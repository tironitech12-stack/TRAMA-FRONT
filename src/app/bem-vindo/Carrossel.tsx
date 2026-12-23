"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Botao, Logo } from "@/componentes/ui";
import { COOKIE_ONBOARDING, gravaCookie } from "@/lib/cookies";

const slides = [
  {
    img: "/img/hero-feira.jpg",
    alt: "Zé Limão e a Tomate discutindo na feira",
    titulo: "Sua próxima novela começa aqui.",
    texto: "Histórias rápidas, personagens inesquecíveis e novos episódios todos os dias.",
  },
  {
    img: "/img/caju-wide.jpg",
    alt: "Família Caju no sofá vendo o celular",
    titulo: "Um episódio puxa o outro.",
    texto: "Capítulos de 2 a 4 minutos na palma da mão. Deslize para cima e descubra o que acontece depois.",
  },
  {
    img: "/img/pomba-wide.jpg",
    alt: "Zé Pomba no bar com uma claquete",
    titulo: "Siga, comente e até crie a sua.",
    texto: "Acompanhe seus criadores favoritos, converse com eles e dê vida à sua própria novela com IA no TRAMA Studio.",
  },
];

/** ESP-02 — Onboarding: 3 slides com swipe (scroll-snap), dots, teclado e autoavanço de 5 s. */
export function Carrossel() {
  const trilho = useRef<HTMLDivElement>(null);
  const [atual, setAtual] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => gravaCookie(COOKIE_ONBOARDING, "1"), []);

  const irPara = useCallback((i: number) => {
    const el = trilho.current;
    if (!el) return;
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduz ? "auto" : "smooth" });
  }, []);

  // Autoavanço: pausa ao tocar; desligado com reduced-motion.
  useEffect(() => {
    if (pausado || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => irPara((atual + 1) % slides.length), 5000);
    return () => clearTimeout(t);
  }, [atual, pausado, irPara]);

  return (
    <main
      className="relative flex min-h-dvh flex-col"
      onPointerDown={() => setPausado(true)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") irPara(Math.min(atual + 1, slides.length - 1));
        if (e.key === "ArrowLeft") irPara(Math.max(atual - 1, 0));
      }}
    >
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-4">
        <span className="w-12" />
        <Logo className="text-[32px]" />
        <Link href="/" className="flex min-h-11 items-center px-1 text-[15px] font-semibold">
          Pular
        </Link>
      </div>

      <section
        aria-roledescription="carrossel"
        aria-label="Apresentação da TRAMA"
        ref={trilho}
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== atual) setAtual(i);
        }}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] focus-visible:outline-none"
      >
        {slides.map((s, i) => (
          <div
            key={s.img}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} de ${slides.length}`}
            aria-hidden={i !== atual}
            className="flex w-full shrink-0 snap-center flex-col"
          >
            <div className="relative h-[58dvh] min-h-[380px] bg-gradient-to-b from-brand/40 to-bg">
              <Image src={s.img} alt={s.alt} fill priority={i === 0} sizes="(max-width: 480px) 100vw, 480px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-bg" />
            </div>
            <div className="relative -mt-14 px-6 text-center">
              <h1 className="text-[30px] font-extrabold leading-9">{s.titulo}</h1>
              <p className="mx-auto mt-3 max-w-[330px] text-[17px] leading-7 text-text-secondary">{s.texto}</p>
            </div>
          </div>
        ))}
      </section>

      <div className="flex flex-col items-center px-6 pb-8">
        <div className="mt-2 flex gap-1">
          {slides.map((s, i) => (
            <button
              key={s.img}
              type="button"
              onClick={() => irPara(i)}
              aria-label={`Slide ${i + 1} de ${slides.length}`}
              aria-current={i === atual || undefined}
              className="flex size-8 items-center justify-center"
            >
              <span className={`block h-2.5 rounded-full transition-all ${i === atual ? "w-6 bg-brand" : "w-2.5 bg-border-strong"}`} />
            </button>
          ))}
        </div>
        <div className="mt-4 w-full">
          <Botao href="/cadastrar">Começar</Botao>
        </div>
        <Link href="/entrar" className="mt-3 flex min-h-11 items-center text-[17px] text-text-secondary">
          Já tenho conta
        </Link>
      </div>
    </main>
  );
}
