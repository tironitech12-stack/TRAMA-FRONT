import { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Logo } from "./ui";
import { cor } from "../lib/tema";

export function Topo({ titulo, voltar, direita, logo = true }: { titulo: string; voltar?: boolean; direita?: ReactNode; logo?: boolean }) {
  const r = useRouter();
  return (
    <View style={{ paddingTop: 8, paddingHorizontal: 12, paddingBottom: 8, gap: 6 }}>
      {logo && <View style={{ alignItems: "center", paddingVertical: 6 }}><Logo tamanho={26} /></View>}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        {voltar && <Pressable onPress={() => r.back()} accessibilityLabel="Voltar" hitSlop={10}><Ionicons name="arrow-back" size={26} color={cor.texto} /></Pressable>}
        <Text numberOfLines={1} style={{ flex: 1, color: cor.texto, fontSize: 26, fontWeight: "800" }}>{titulo}</Text>
        {direita}
      </View>
    </View>
  );
}

export function Selo({ texto, tom }: { texto: string; tom: "ok" | "marca" | "neutro" | "perigo" | "aviso" }) {
  const c = { ok: cor.sucesso, marca: "#b79cff", neutro: cor.mudo, perigo: cor.perigo, aviso: cor.aviso }[tom];
  return (
    <View style={{ borderWidth: 1, borderColor: c, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3, backgroundColor: tom === "ok" ? cor.sucessoBg : "transparent" }}>
      <Text style={{ color: c, fontWeight: "700", fontSize: 12 }}>{texto}</Text>
    </View>
  );
}
