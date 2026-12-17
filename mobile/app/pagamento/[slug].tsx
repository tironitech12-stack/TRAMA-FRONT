import { useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, s } from "../../src/componentes/ui";
import { achaNovela, formataReais } from "../../src/lib/dados";
import { img } from "../../src/lib/imagens";
import { comprar } from "../../src/lib/compras";
import { cor, raio } from "../../src/lib/tema";

export default function Pagamento() {
  const { slug, plano, ep } = useLocalSearchParams<{ slug: string; plano?: string; ep?: string }>();
  const r = useRouter();
  const n = achaNovela(slug);
  const [forma, setForma] = useState<"pix" | "cartao">("pix");
  if (!n) return <Redirect href="/(tabs)" />;
  const temporada = plano !== "episodio";
  const valor = temporada ? n.precoTemporadaCentavos : n.precoEpisodioCentavos;

  return (
    <SafeAreaView style={s.tela}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        <Text style={s.h1}>Pagamento</Text>
        <View style={{ flexDirection: "row", gap: 12, backgroundColor: cor.surface, borderRadius: raio.md, padding: 12, borderWidth: 1, borderColor: cor.borda }}>
          <Image source={img(n.capa)} style={{ width: 80, height: 100, borderRadius: 10 }} contentFit="cover" />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 17 }}>{n.titulo}</Text>
            <Text style={s.mudo}>{temporada ? `Temporada completa (${n.episodios - n.gratis} eps)` : `Episódio ${ep}`}</Text>
            <Text style={{ color: cor.marca, fontWeight: "800", fontSize: 18 }}>{formataReais(valor)}</Text>
          </View>
        </View>
        <Text style={{ color: cor.texto, fontWeight: "700" }}>Forma de pagamento</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          {(["pix", "cartao"] as const).map((f) => (
            <Pressable key={f} onPress={() => setForma(f)} style={{ flex: 1, padding: 14, borderRadius: raio.md, borderWidth: 1.5, alignItems: "center", borderColor: forma === f ? cor.marca : cor.borda, backgroundColor: forma === f ? cor.marcaSoft : cor.surface }}>
              <Text style={{ color: cor.texto, fontWeight: "700" }}>{f === "pix" ? "Pix" : "Cartão"}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.mudo}>Pagamento simulado: nenhuma cobrança real é feita.</Text>
        <Botao
          titulo={forma === "pix" ? `Gerar Pix de ${formataReais(valor)}` : `Pagar ${formataReais(valor)}`}
          onPress={async () => { await comprar(n.slug, temporada ? undefined : Number(ep)); r.replace({ pathname: "/aprovado/[slug]", params: { slug: n.slug, plano: temporada ? "temporada" : "episodio" } }); }}
        />
        <Botao titulo="Cancelar" variante="texto" onPress={() => r.back()} />
      </ScrollView>
    </SafeAreaView>
  );
}
