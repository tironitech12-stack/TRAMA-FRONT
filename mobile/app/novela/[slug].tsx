import { useEffect, useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, SeloIdade, s } from "../../src/componentes/ui";
import { achaNovela, formataReais, pad2, tituloEpisodio } from "../../src/lib/dados";
import { img } from "../../src/lib/imagens";
import { lerCompras, liberado } from "../../src/lib/compras";
import { cor, raio } from "../../src/lib/tema";

export default function Novela() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const r = useRouter();
  const n = achaNovela(slug);
  const [compras, setCompras] = useState<string[]>([]);
  useEffect(() => { lerCompras().then(setCompras); }, []);
  const [modal, setModal] = useState(false);
  const [plano, setPlano] = useState<"episodio" | "temporada">("temporada");
  if (!n) return <Redirect href="/(tabs)" />;

  const proximo = n.gratis + 1;
  const abrir = (ep: number) =>
    liberado(compras, n.slug, ep, n.gratis)
      ? r.push({ pathname: "/assistir/[slug]/[ep]", params: { slug: n.slug, ep: String(ep) } })
      : setModal(true);

  return (
    <SafeAreaView style={s.tela}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View>
          <Image source={img(n.wide)} style={{ height: 230 }} contentFit="cover" />
          <Pressable onPress={() => r.back()} accessibilityLabel="Voltar" style={{ position: "absolute", top: 12, left: 12, backgroundColor: "#0008", borderRadius: 20, padding: 8 }}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
        </View>
        <View style={{ padding: 16, gap: 10 }}>
          <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
            <SeloIdade valor={n.classificacao} />
            <Text style={s.mudo}>{n.genero} • {n.episodios} episódios</Text>
          </View>
          <Text style={s.h1}>{n.titulo}</Text>
          <Text style={{ color: cor.mudo, lineHeight: 21 }}>{n.sinopse}</Text>
          <Botao titulo="Assistir ep. 1" icone={<Ionicons name="play" size={18} color="#fff" />} onPress={() => abrir(1)} />
        </View>
        <Text style={[s.h2, { paddingHorizontal: 16, marginBottom: 10 }]}>Episódios</Text>
        <View style={{ gap: 10, paddingHorizontal: 16 }}>
          {Array.from({ length: Math.min(n.episodios, 12) }, (_, i) => i + 1).map((ep) => {
            const ok = liberado(compras, n.slug, ep, n.gratis);
            return (
              <Pressable key={ep} onPress={() => abrir(ep)} style={{ flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: cor.surface, borderRadius: raio.md, padding: 12, borderWidth: 1, borderColor: cor.borda }}>
                <Text style={{ color: cor.marca, fontWeight: "800", width: 28 }}>{pad2(ep)}</Text>
                <Text numberOfLines={1} style={{ color: cor.texto, flex: 1, fontWeight: "600" }}>{tituloEpisodio(n, ep)}</Text>
                <Ionicons name={ok ? "play-circle" : "lock-closed"} size={22} color={ok ? cor.marca : cor.mudo} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {modal && (
        <View style={{ position: "absolute", inset: 0, backgroundColor: "#000a", justifyContent: "flex-end" }}>
          <View style={{ backgroundColor: cor.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, gap: 12, borderWidth: 1, borderColor: cor.borda }}>
            <Text style={{ color: cor.texto, fontSize: 26, fontWeight: "900", textAlign: "center" }}>A confusão só está começando!</Text>
            <Text style={{ color: cor.mudo, textAlign: "center" }}>Desbloqueie os próximos episódios e acompanhe a história sem interrupções.</Text>
            {([
              ["episodio", `Próximo episódio • ${formataReais(n.precoEpisodioCentavos)}`, `Desbloqueia o Episódio ${pad2(proximo)} (1 episódio)`],
              ["temporada", `Temporada completa • ${formataReais(n.precoTemporadaCentavos)}`, `Desbloqueia os Episódios ${pad2(proximo)} ao ${n.episodios} (${n.episodios - n.gratis} episódios)`],
            ] as const).map(([id, t, d]) => (
              <Pressable key={id} onPress={() => setPlano(id)} style={{ padding: 14, borderRadius: raio.md, borderWidth: 1.5, borderColor: plano === id ? cor.marca : cor.borda, backgroundColor: plano === id ? cor.marcaSoft : cor.surface }}>
                {id === "temporada" && <Text style={{ color: "#fff", backgroundColor: cor.rosa, alignSelf: "flex-start", fontSize: 11, fontWeight: "800", paddingHorizontal: 8, borderRadius: 4, marginBottom: 4 }}>RECOMENDADO</Text>}
                <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 16 }}>{t}</Text>
                <Text style={s.mudo}>{d}</Text>
              </Pressable>
            ))}
            <Botao
              titulo={plano === "temporada" ? "Desbloquear temporada" : "Desbloquear episódio"}
              icone={<Ionicons name="lock-open-outline" size={18} color="#fff" />}
              onPress={() => { setModal(false); r.push({ pathname: "/pagamento/[slug]", params: { slug: n.slug, plano, ep: String(proximo) } }); }}
            />
            <Botao titulo="Agora não" variante="texto" onPress={() => setModal(false)} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}
