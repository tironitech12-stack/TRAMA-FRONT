import { Logo } from "@/componentes/ui";
import { Abertura as Progresso } from "./Abertura";

export const metadata = { title: "TRAMA" };

/** ESP-01 — Splash (modelo 01). */
export default function Abertura() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#2b1466_0%,var(--bg)_65%)] px-6 text-center">
      <Logo className="text-[clamp(48px,18vw,76px)]" />
      <p className="mt-3 text-[17px] text-white/90">Toda história tem um próximo episódio.</p>
      <Progresso />
    </main>
  );
}
