import { NextResponse, type NextRequest } from "next/server";
import { decidirAcesso, sessaoDoCookie } from "@/lib/auth/guardas";

/**
 * Guardas de rota (Next 16: "proxy" substitui "middleware").
 * Desligadas por padrão até o login real existir (Fase 1): ligue com TRAMA_GUARDAS=on.
 */
export function proxy(request: NextRequest) {
  if (process.env.TRAMA_GUARDAS !== "on") return NextResponse.next();

  const sessao = sessaoDoCookie(request.cookies.get("trama_papel")?.value);
  const decisao = decidirAcesso(request.nextUrl.pathname, sessao);
  if (decisao.acao === "redirecionar") return NextResponse.redirect(new URL(decisao.para, request.url));
  return NextResponse.next();
}

export const config = {
  // Não roda em arquivos estáticos, imagens, API interna nem no service worker do MSW.
  matcher: ["/((?!api|_next/static|_next/image|img/|favicon.ico|mockServiceWorker.js|.*\\.(?:png|jpg|jpeg|svg|webp)$).*)"],
};
