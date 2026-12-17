import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAVE = "trama:comprados"; // valores "slug:ep" ou "slug:*"

export async function lerCompras(): Promise<string[]> {
  try { return JSON.parse((await AsyncStorage.getItem(CHAVE)) ?? "[]"); } catch { return []; }
}
export async function comprar(slug: string, ep?: number) {
  const atual = await lerCompras();
  const item = ep ? `${slug}:${ep}` : `${slug}:*`;
  if (!atual.includes(item)) await AsyncStorage.setItem(CHAVE, JSON.stringify([...atual, item]));
}
export function liberado(compras: string[], slug: string, ep: number, gratis: number) {
  return ep <= gratis || compras.includes(`${slug}:*`) || compras.includes(`${slug}:${ep}`);
}
