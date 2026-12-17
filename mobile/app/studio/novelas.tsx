import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { Botao, s } from "../../src/componentes/ui";
import { novelas } from "../../src/lib/dados";
import { img } from "../../src/lib/imagens";
import { cor, raio } from "../../src/lib/tema";

export default function MinhasNovelas() {
  const r = useRouter();
  const minhas = novelas.filter((n) => n.criador.handle === "universodafeira");
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Novelas" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        {minhas.map((n, i) => (
          <Pressable key={n.slug} onPress={() => r.push({ pathname: "/studio/novela/[slug]", params: { slug: n.slug } })} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 8 }}>
            <Image source={img(n.capa)} style={{ width: 80, height: 80, borderRadius: 10 }} contentFit="cover" />
            <View style={{ flex: 1 }}><Text style={{ color: cor.texto, fontWeight: "800", fontSize: 17 }}>{n.titulo}</Text><Text style={s.mudo}>{n.genero} • {n.episodios} episódios</Text></View>
            <Selo texto={i === 0 ? "Publicada" : "Rascunho"} tom={i === 0 ? "ok" : "neutro"} />
          </Pressable>
        ))}
        <Botao titulo="Nova novela" onPress={() => r.push("/studio/nova")} />
      </ScrollView>
    </SafeAreaView>
  );
}
