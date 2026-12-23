"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError } from "@/lib/api/cliente";

/** Provedores globais do app: cache de dados (TanStack Query). Zustand não precisa de provider. */
export function Provedores({ children }: { children: React.ReactNode }) {
  const [cliente] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            // repete só erros de rede/servidor, nunca 4xx (02 §8)
            retry: (tentativas, erro) => tentativas < 2 && (!(erro instanceof ApiError) || erro.repetivel),
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  return <QueryClientProvider client={cliente}>{children}</QueryClientProvider>;
}
