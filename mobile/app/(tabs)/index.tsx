import { useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Chip, CartaoVertical, Logo, Secao, SeloIdade, s } from "../../src/componentes/ui";
import { novelas, tituloEpisodio } from "../../src/lib/dados";
import { img } from "../../src/lib/imagens";
import { cor, raio } from "../../src/lib/tema";

export default function Inicio() {
  const r = useRouter();
  const [filtro, setFiltro] = useState("Para você");
  const lista = filtro === "Para você" ? novelas : novelas.filter((n) => n.genero === filtro);
  const destaque = lista[0] ?? novelas[0];
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ padding: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}><Logo /><Pressable onPress={() => r.push("/notificacoes")} accessibilityLabel="Notificações"><Ionicons name="notifications-outline" size={26} color={cor.texto} /></Pressable></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16 }}>
          {["Para você", "Humor", "Drama", "Comédia"].map((f) => <Chip key={f} rotulo={f} ativo={f === filtro} onPress={() => setFiltro(f)} />)}
        </ScrollView>

        <Pressable onPress={() => r.push({ pathname: "/novela/[slug]", params: { slug: destaque.slug } })} style={{ margin: 16 }}>
          <Image source={img(destaque.wide)} style={{ height: 190, borderRadius: raio.lg }} contentFit="cover" />
          <View style={{ position: "absolute", left: 14, bottom: 14, right: 14, gap: 4 }}>
            <SeloIdade valor={destaque.classificacao} />
            <Text style={{ color: "#fff", fontSize: 24, fontWeight: "900" }}>{destaque.titulo}</Text>
            <Text numberOfLines={1} style={{ color: "#ddd" }}>{destaque.sinopse}</Text>
          </View>
        </Pressable>

        <Secao titulo="Continuar assistindo">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}>
            {novelas.slice(0, 2).map((n) => (
              <Pressable key={n.slug} style={{ width: 190 }} onPress={() => r.push({ pathname: "/assistir/[slug]/[ep]", params: { slug: n.slug, ep: "1" } })}>
                <Image source={img(n.wide)} style={{ width: 190, height: 110, borderRadius: raio.md }} contentFit="cover" />
                <Text numberOfLines={1} style={s.cartaoTitulo}>{n.titulo}</Text>
                <Text style={s.mudo}>Ep. 1 • {tituloEpisodio(n, 1)}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </Secao>

        <Secao titulo="Em alta na TRAMA">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}>
            {novelas.filter((n) => n.emAlta).map((n) => <CartaoVertical key={n.slug} n={n} />)}
          </ScrollView>
        </Secao>
      </ScrollView>
    </SafeAreaView>
  );
}
