// Sessão simulada (sem back-end). Trocar por autenticação real depois.
import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Papel = "espectador" | "criador" | "admin";
export type Sessao = { papel: Papel; email: string; nome: string } | null;
const CHAVE = "trama:sessao";

export async function lerSessao(): Promise<Sessao> {
  try { return JSON.parse((await AsyncStorage.getItem(CHAVE)) ?? "null"); } catch { return null; }
}
export async function entrar(papel: Papel, email: string, nome?: string) {
  const s = { papel, email, nome: nome || email.split("@")[0] };
  await AsyncStorage.setItem(CHAVE, JSON.stringify(s));
  return s;
}
export const sair = () => AsyncStorage.removeItem(CHAVE);

export function useSessao() {
  const [sessao, setSessao] = useState<Sessao>(null);
  const [pronto, setPronto] = useState(false);
  const recarregar = useCallback(() => lerSessao().then((x) => { setSessao(x); setPronto(true); }), []);
  useEffect(() => { recarregar(); }, [recarregar]);
  return { sessao, pronto, recarregar };
}

export const emailValido = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
