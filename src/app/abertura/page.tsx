import { Logo } from "@/componentes/ui";

export const metadata = { title: "Abertura" };

export default function Abertura() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#2b1466_0%,#0a0614_65%)] px-6 text-center">
      <Logo className="text-[68px]" />
      <p className="mt-3 text-[17px] text-white/90">Toda história tem um próximo episódio.</p>
      <div className="absolute inset-x-12 bottom-[22%] h-1.5 rounded-full bg-white/10" role="progressbar" aria-label="Carregando" aria-valuenow={45} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-1.5 w-[45%] rounded-full bg-gradient-to-r from-brand to-[#b794ff]" />
      </div>
    </main>
  );
}
