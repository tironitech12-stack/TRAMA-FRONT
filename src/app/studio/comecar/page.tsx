import Image from "next/image";
import { ArrowRight, Camera, CreditCard, ShieldCheck, User } from "lucide-react";
import { Botao, Campo, Logo, classeInput } from "@/componentes/ui";

export const metadata = { title: "Começar a criar" };

export default function Comecar() {
  const passos = [{ n: "Perfil", I: User, ativo: true }, { n: "Direitos", I: ShieldCheck }, { n: "Recebimentos", I: CreditCard }];
  return (
    <main className="pb-6">
      <div className="relative">
        <Image src="/img/hero-feira.jpg" alt="" width={840} height={830} priority className="h-[260px] w-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/30 to-transparent" />
        <div className="absolute left-4 top-3"><Logo className="text-[26px]" href="/studio" /><span className="ml-2 text-[22px] italic text-[#a78bfa]">Studio</span></div>
        <div className="absolute bottom-6 left-4 max-w-[190px]">
          <h1 className="text-[34px] font-extrabold leading-9">Comece a criar</h1>
          <p className="mt-2 text-[14px] leading-5 text-white/90">Publique suas histórias, construa sua audiência e monetize seu conteúdo.</p>
        </div>
      </div>
      <p className="px-4 pt-4 text-[19px] font-bold">Etapa 1 de 3</p>
      <ol className="mt-3 flex items-start px-6" aria-label="Etapas">
        {passos.map(({ n, I, ativo }, i) => (
          <li key={n} className="flex flex-1 flex-col items-center" aria-current={ativo ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={`h-[3px] flex-1 ${i === 0 ? "bg-transparent" : "bg-border"}`} />
              <span className={`flex size-14 items-center justify-center rounded-full border-2 ${ativo ? "border-brand bg-brand" : "border-border bg-surface-2"}`}><I size={26} /></span>
              <span className={`h-[3px] flex-1 ${i === passos.length - 1 ? "bg-transparent" : ativo ? "bg-brand" : "bg-border"}`} />
            </div>
            <span className={`mt-2 text-[16px] ${ativo ? "font-bold" : "text-muted"}`}>{n}</span>
          </li>
        ))}
      </ol>
      <form className="mx-4 mt-5 grid gap-4 rounded-3xl border border-border bg-surface p-4">
        <div className="grid grid-cols-[40%_1fr] gap-4">
          <div className="relative">
            <Image src="/img/avatar-feira.jpg" alt="Avatar do canal" width={160} height={160} className="aspect-square w-full rounded-full border-[3px] border-brand object-cover" />
            <span className="absolute bottom-0 right-0 flex size-11 items-center justify-center rounded-full bg-brand" aria-hidden="true"><Camera size={22} /></span>
          </div>
          <div className="grid gap-2">
            <Campo id="canal" rotulo="Nome do canal"><input id="canal" defaultValue="Universo da Feira" className={classeInput} /></Campo>
            <Campo id="user" rotulo="Nome de usuário"><input id="user" defaultValue="@universodafeira" className={classeInput} /></Campo>
          </div>
        </div>
        <Campo id="cat" rotulo="Categoria"><select id="cat" className={classeInput}><option>Humor</option><option>Drama</option><option>Fantasia</option><option>Surreal</option></select></Campo>
        <Campo id="sobre" rotulo="Sobre seu canal"><textarea id="sobre" maxLength={160} defaultValue="As confusões mais engraçadas da feira com o Zé Limão, clientes, barracos e muita brasilidade!" className="h-24 w-full resize-none rounded-xl border border-border bg-transparent p-4 text-[17px]" /></Campo>
        <div>
          <p className="mb-1.5 text-[15px] font-semibold">Capa do canal <span className="font-normal text-muted">(opcional)</span></p>
          <Image src="/img/capa-canal.jpg" alt="Capa do canal" width={748} height={192} className="aspect-[4/1] w-full rounded-xl border border-border object-cover" />
        </div>
      </form>
      <div className="mt-5 px-4"><Botao href="/studio">Continuar <ArrowRight size={22} /></Botao></div>
    </main>
  );
}
