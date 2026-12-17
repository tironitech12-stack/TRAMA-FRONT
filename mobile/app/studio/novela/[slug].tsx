import { useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../../src/componentes/Cabecalho";
import { s } from "../../../src/componentes/ui";
import { achaNovela, formataReais } from "../../../src/lib/dados";
import { episodiosStudio } from "../../../src/lib/mocksAdmin";
import { img } from "../../../src/lib/imagens";
import { cor, raio } from "../../../src/lib/tema";

const abas = ["Episódios", "Detalhes", "Monetização"] as const;

export default function StudioNovela() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const n = achaNovela(slug);
  const [aba, setAba] = useState<(typeof abas)[number]>("Episódios");
  if (!n) return <Redirect href="/studio/novelas" />;
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo={n.titulo} voltar />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ flexDirection: "row", gap: 14, padding: 16 }}>
          <Image source={img(n.capa)} style={{ width: 120, height: 120, borderRadius: 16 }} contentFit="cover" />
          <View style={{ flex: 1, gap: 6 }}>
            <Text numberOfLines={3} style={{ color: cor.mudo }}>{n.sinopse}</Text>
            <View style={{ alignSelf: "flex-start" }}><Selo texto="Publicada" tom="ok" /></View>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 10, paddingHorizontal: 16 }}>
          <View style={{ flex: 1, height: 48, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, justifyContent: "center", paddingHorizontal: 14 }}><Text style={{ color: cor.texto }}>Temporada 1</Text></View>
          <Pressable style={{ flex: 1, height: 48, borderRadius: raio.md, backgroundColor: cor.marca, flexDirection: "row", gap: 6, alignItems: "center", justifyContent: "center" }}><Ionicons name="add" size={20} color="#fff" /><Text style={{ color: "#fff", fontWeight: "800" }}>Episódio</Text></Pressable>
        </View>
        <View style={{ flexDirection: "row", marginTop: 14, borderBottomWidth: 1, borderBottomColor: cor.borda }}>
          {abas.map((a) => (
            <Pressable key={a} onPress={() => setAba(a)} style={{ flex: 1, paddingVertical: 12, alignItems: "center", borderBottomWidth: 3, borderBottomColor: aba === a ? cor.marca : "transparent" }}>
              <Text style={{ color: aba === a ? "#b79cff" : cor.mudo, fontWeight: "700", fontSize: 16 }}>{a}</Text>
            </Pressable>
          ))}
        </View>
        {aba === "Episódios" && (
          <View style={{ padding: 12, gap: 8 }}>
            {episodiosStudio.map((e) => (
              <View key={e.n} style={{ flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 8 }}>
                <Ionicons name="reorder-two-outline" size={22} color={cor.mudo} />
                <View>
                  <Image source={img(e.img)} style={{ width: 96, height: 62, borderRadius: 8 }} contentFit="cover" />
                  <Text style={{ position: "absolute", right: 4, bottom: 3, color: "#fff", backgroundColor: "#000b", fontSize: 10, fontWeight: "700", paddingHorizontal: 3 }}>{e.d}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.mudo}>Ep. {e.n}</Text>
                  <Text numberOfLines={1} style={{ color: cor.texto, fontWeight: "800" }}>{e.t}</Text>
                  <Text numberOfLines={1} style={{ color: cor.mudo, fontSize: 11 }}>{e.v}</Text>
                </View>
                <Selo texto={e.st === "pub" ? "Publicada" : e.st === "agenda" ? "Agendado" : "Rascunho"} tom={e.st === "pub" ? "ok" : e.st === "agenda" ? "marca" : "neutro"} />
              </View>
            ))}
          </View>
        )}
        {aba === "Detalhes" && (
          <View style={{ padding: 16, gap: 8 }}>
            <Text style={{ color: cor.texto }}>Gênero: {n.genero}</Text>
            <Text style={{ color: cor.texto }}>Classificação: {n.classificacao}</Text>
            <Text style={{ color: cor.texto }}>Episódios: {n.episodios}</Text>
            <Text style={{ color: cor.texto }}>Produzida com IA: sim</Text>
          </View>
        )}
        {aba === "Monetização" && (
          <View style={{ padding: 16, gap: 8 }}>
            <Text style={{ color: cor.texto }}>Episódios grátis: {n.gratis}</Text>
            <Text style={{ color: cor.texto }}>Preço por episódio: {formataReais(n.precoEpisodioCentavos)}</Text>
            <Text style={{ color: cor.texto }}>Temporada completa: {formataReais(n.precoTemporadaCentavos)}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
