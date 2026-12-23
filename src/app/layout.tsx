import type { Metadata, Viewport } from "next";
import { Inter, Montserrat } from "next/font/google";
import "./globals.css";
import { BarraInferior } from "@/componentes/BarraInferior";
import { Provedores } from "@/componentes/Provedores";
import { AvisoCookies } from "@/componentes/AvisoCookies";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: { default: "TRAMA — Toda história tem um próximo episódio", template: "%s · TRAMA" },
  description: "Novelas curtas criadas por inteligência artificial.",
};

export const viewport: Viewport = { themeColor: "#0b0d17", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${montserrat.variable} h-full antialiased`}>
      <body className="min-h-full">
        <Provedores>
          <div className="mx-auto min-h-dvh w-full max-w-[480px] pb-[84px] md:max-w-3xl">{children}</div>
          <BarraInferior />
          <AvisoCookies />
        </Provedores>
      </body>
    </html>
  );
}
