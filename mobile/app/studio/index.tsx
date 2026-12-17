import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { Botao, s } from "../../src/componentes/ui";
import { formataNumero, formataReais, novelas } from "../../src/lib/dados";
import { img } from "../../src/lib/imagens";
import { sair } from "../../src/lib/sessao";
import { cor, raio } from "../../src/lib/tema";

export default function Studio() {
  const r = useRouter();
  const minhas = novelas.filter((n) => n.criador.handle === "universodafeira");
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Studio" direita={<Pressable onPress={async () => { await sair(); r.replace("/studio/entrar"); }}><Text style={{ color: cor.mudo }}>Sair</Text></Pressable>} />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 16 }}>
          {[["Visualizações", formataNumero(155500)], ["Seguidores", formataNumero(18400)], ["Ganhos do mês", formataReais(184230)]].map(([t, v]) => (
            <View key={t} style={{ flex: 1, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 10, alignItems: "center" }}>
              <Text style={{ color: cor.mudo, fontSize: 12 }}>{t}</Text>
              <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 17 }}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 16, marginTop: 22, marginBottom: 10 }}>
          <Text style={s.h2}>Minhas novelas</Text>
          <Pressable onPress={() => r.push("/studio/novelas")}><Text style={{ color: cor.marca, fontWeight: "700" }}>Ver todas</Text></Pressable>
        </View>
        <View style={{ gap: 10, paddingHorizontal: 16 }}>
          {minhas.map((n) => (
            <Pressable key={n.slug} onPress={() => r.push({ pathname: "/studio/novela/[slug]", params: { slug: n.slug } })} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 8 }}>
              <Image source={img(n.wide)} style={{ width: 110, height: 68, borderRadius: 10 }} contentFit="cover" />
              <View style={{ flex: 1 }}><Text style={{ color: cor.texto, fontWeight: "800", fontSize: 16 }}>{n.titulo}</Text><Text style={s.mudo}>{n.episodios} episódios</Text></View>
              <Selo texto="Publicada" tom="ok" />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
