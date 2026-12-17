import Link from "next/link";
import { TopoPagina } from "@/componentes/ui";

export const metadata = { title: "Conta" };

const links = [
  ["/entrar", "Entrar ou trocar de conta"],
  ["/premium", "TRAMA Premium"],
  ["/studio", "Studio do criador"],
  ["/legal/termos", "Termos de uso"],
  ["/legal/privacidade", "Política de privacidade"],
  ["/legal/classificacao", "Classificação indicativa"],
  ["/legal/ia", "Conteúdo gerado por IA"],
] as const;

export default function Conta() {
  return (
    <main>
      <TopoPagina titulo="Perfil" />
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {links.map(([href, rotulo]) => (
          <li key={href}>
            <Link href={href} className="flex min-h-14 items-center justify-between px-4">
              {rotulo}
              <span aria-hidden="true" className="text-muted">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
