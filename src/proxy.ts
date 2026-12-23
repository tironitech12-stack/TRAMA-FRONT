import { NextResponse, type NextRequest } from "next/server";
import { decidirAcesso, sessaoDoCookie } from "@/lib/auth/guardas";

/**
 * Guardas de rota (Next 16: "proxy" substitui "middleware").
 * Ligadas por padrão; TRAMA_GUARDAS=off desliga (útil para demonstrar telas sem login).
 */
export function proxy(request: NextRequest) {
  if (process.env.TRAMA_GUARDAS === "off") return NextResponse.next();

  const sessao = sessaoDoCookie(request.cookies.get("trama_papel")?.value);
  // Primeiro acesso (ESP-01/02): visitante sem o cookie de onboarding vai para as boas-vindas.
  if (request.nextUrl.pathname === "/" && sessao.tipo === "anonimo" && !request.cookies.has("trama_seen_onboarding")) {
    return NextResponse.redirect(new URL("/bem-vindo", request.url));
  }
  const decisao = decidirAcesso(request.nextUrl.pathname, sessao);
  if (decisao.acao === "redirecionar") return NextResponse.redirect(new URL(decisao.para, request.url));
  return NextResponse.next();
}

export const config = {
  // Não roda em arquivos estáticos, imagens, API interna nem no service worker do MSW.
  matcher: ["/((?!api|_next/static|_next/image|img/|favicon.ico|mockServiceWorker.js|.*\\.(?:png|jpg|jpeg|svg|webp)$).*)"],
};
