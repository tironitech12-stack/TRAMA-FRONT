import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { cor, raio } from "../lib/tema";
import { img } from "../lib/imagens";
import { formataNumero, type Novela } from "../lib/dados";

export function Logo({ tamanho = 28 }: { tamanho?: number }) {
  return <Text style={{ color: cor.texto, fontSize: tamanho, fontWeight: "900", letterSpacing: 0.5 }}>TRAMA</Text>;
}

export function Botao({ titulo, onPress, variante = "marca", icone, style }: {
  titulo: string; onPress: () => void; variante?: "marca" | "contorno" | "texto"; icone?: ReactNode; style?: ViewStyle;
}) {
  const v = variante;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.botao,
        v === "marca" && { backgroundColor: cor.marca },
        v === "contorno" && { borderWidth: 1, borderColor: cor.borda },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {icone}
      <Text style={[s.botaoTxt, v === "texto" && { color: cor.mudo, fontWeight: "600" }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Chip({ rotulo, ativo, onPress }: { rotulo: string; ativo?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, ativo && { backgroundColor: cor.marca, borderColor: cor.marca }]}>
      <Text style={{ color: cor.texto, fontWeight: "700" }}>{rotulo}</Text>
    </Pressable>
  );
}

export function SeloIdade({ valor }: { valor: string }) {
  return (
    <View style={s.idade}><Text style={{ color: "#111", fontWeight: "800", fontSize: 12 }}>{valor}</Text></View>
  );
}

export function CartaoVertical({ n, largura = 150 }: { n: Novela; largura?: number }) {
  return (
    <Link href={{ pathname: "/novela/[slug]", params: { slug: n.slug } }} asChild>
      <Pressable style={{ width: largura }}>
        <View>
          <Image source={img(n.capa)} style={{ width: largura, height: largura * 1.45, borderRadius: raio.md }} contentFit="cover" />
          <View style={{ position: "absolute", top: 8, left: 8 }}><SeloIdade valor={n.classificacao} /></View>
        </View>
        <Text numberOfLines={1} style={s.cartaoTitulo}>{n.titulo}</Text>
        <Text style={s.mudo}>{formataNumero(n.visualizacoes)} views</Text>
      </Pressable>
    </Link>
  );
}

export function LinhaNovela({ n }: { n: Novela }) {
  return (
    <Link href={{ pathname: "/novela/[slug]", params: { slug: n.slug } }} asChild>
      <Pressable style={s.linha}>
        <Image source={img(n.wide)} style={{ width: 150, height: "100%" }} contentFit="cover" />
        <View style={{ flex: 1, padding: 12, gap: 4 }}>
          <Text numberOfLines={1} style={s.cartaoTitulo}>{n.titulo}</Text>
          <Text numberOfLines={2} style={s.mudo}>{n.sinopse}</Text>
          <Text style={{ color: cor.rosa, fontWeight: "700", fontSize: 13 }}>{n.genero} • {n.episodios} episódios</Text>
        </View>
      </Pressable>
    </Link>
  );
}

export function Secao({ titulo, children, direita }: { titulo: string; children: ReactNode; direita?: ReactNode }) {
  return (
    <View style={{ marginTop: 22 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", paddingHorizontal: 16, marginBottom: 12 }}>
        <Text style={s.h2}>{titulo}</Text>{direita}
      </View>
      {children}
    </View>
  );
}

export const s = StyleSheet.create({
  botao: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", height: 52, borderRadius: raio.pill, paddingHorizontal: 20 },
  botaoTxt: { color: cor.texto, fontSize: 16, fontWeight: "700" },
  chip: { paddingHorizontal: 18, height: 40, borderRadius: raio.pill, borderWidth: 1, borderColor: cor.borda, justifyContent: "center" },
  idade: { backgroundColor: "#f5c518", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 1 },
  cartaoTitulo: { color: cor.texto, fontSize: 16, fontWeight: "700", marginTop: 8 },
  mudo: { color: cor.mudo, fontSize: 13 },
  h1: { color: cor.texto, fontSize: 28, fontWeight: "800" },
  h2: { color: cor.texto, fontSize: 22, fontWeight: "800" },
  linha: { flexDirection: "row", height: 130, backgroundColor: cor.surface, borderRadius: raio.md, overflow: "hidden", borderWidth: 1, borderColor: cor.borda },
  tela: { flex: 1, backgroundColor: cor.bg },
});
