import { useEffect, useState } from "react";
import { View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, s } from "../../../src/componentes/ui";
import { achaNovela, pad2, tituloEpisodio } from "../../../src/lib/dados";
import { img } from "../../../src/lib/imagens";
import { lerCompras, liberado } from "../../../src/lib/compras";
import { cor } from "../../../src/lib/tema";

export default function Assistir() {
  const { slug, ep: epStr } = useLocalSearchParams<{ slug: string; ep: string }>();
  const r = useRouter();
  const n = achaNovela(slug);
  const ep = Number(epStr) || 1;
  const [compras, setCompras] = useState<string[] | null>(null);
  const [tocando, setTocando] = useState(true);
  useEffect(() => { lerCompras().then(setCompras); }, []);
  if (!n) return <Redirect href="/(tabs)" />;
  if (!compras) return <View style={s.tela} />;
  const ok = liberado(compras, n.slug, ep, n.gratis);
  const fundo = img(ep % 2 ? "ep01.jpg" : "ep02.jpg");

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#000" }}>
      <Image source={fundo} style={{ position: "absolute", inset: 0 }} contentFit="cover" blurRadius={ok ? 0 : 25} />
      <LinearGradient colors={["#000a", "transparent", "#000c"]} style={{ position: "absolute", inset: 0 }} />
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}>
        <Pressable onPress={() => r.back()} accessibilityLabel="Voltar"><Ionicons name="arrow-back" size={26} color="#fff" /></Pressable>
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ color: "#fff", fontWeight: "800" }}>{n.titulo}</Text>
          <Text style={{ color: "#ddd", fontSize: 12 }}>Ep. {pad2(ep)} • {tituloEpisodio(n, ep)}</Text>
        </View>
        <Pressable onPress={() => r.push({ pathname: "/denunciar", params: { slug, ep: String(ep) } })} accessibilityLabel="Denunciar"><Ionicons name="flag-outline" size={22} color="#fff" /></Pressable>
      </View>

      {ok ? (
        <Pressable style={{ flex: 1, justifyContent: "flex-end", padding: 20 }} onPress={() => setTocando((t) => !t)}>
          <View style={{ alignSelf: "center", marginBottom: "auto", marginTop: "auto" }}>
            {!tocando && <Ionicons name="play-circle" size={84} color="#fff" />}
          </View>
          <Text style={{ color: "#fff", backgroundColor: "#000a", alignSelf: "center", padding: 8, borderRadius: 8, textAlign: "center" }}>Legenda de exemplo do episódio {pad2(ep)}</Text>
          {ep < n.episodios && (
            <View style={{ marginTop: 14 }}><Botao titulo="Próximo episódio" onPress={() => r.replace({ pathname: "/assistir/[slug]/[ep]", params: { slug, ep: String(ep + 1) } })} /></View>
          )}
        </Pressable>
      ) : (
        <View style={{ flex: 1, justifyContent: "center", padding: 24, gap: 12 }}>
          <Ionicons name="lock-closed" size={40} color="#fff" style={{ alignSelf: "center" }} />
          <Text style={{ color: "#fff", fontSize: 22, fontWeight: "900", textAlign: "center" }}>Este episódio está bloqueado</Text>
          <Botao titulo="Desbloquear" onPress={() => r.replace({ pathname: "/pagamento/[slug]", params: { slug, plano: "temporada", ep: String(ep) } })} />
          <Botao titulo="Voltar para a novela" variante="contorno" onPress={() => r.back()} />
        </View>
      )}
    </SafeAreaView>
  );
}
