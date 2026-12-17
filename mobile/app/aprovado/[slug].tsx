import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, Logo, s } from "../../src/componentes/ui";
import { achaNovela } from "../../src/lib/dados";
import { cor } from "../../src/lib/tema";

export default function Aprovado() {
  const { slug, plano } = useLocalSearchParams<{ slug: string; plano?: string }>();
  const r = useRouter();
  const n = achaNovela(slug);
  if (!n) return <Redirect href="/(tabs)" />;
  return (
    <SafeAreaView style={s.tela}>
      <View style={{ flex: 1, padding: 24, alignItems: "center", justifyContent: "center", gap: 14 }}>
        <Logo />
        <Ionicons name="checkmark-circle" size={96} color={cor.sucesso} />
        <Text style={{ color: cor.texto, fontSize: 30, fontWeight: "900", textAlign: "center" }}>Pagamento aprovado!</Text>
        <Text style={{ color: cor.mudo, textAlign: "center" }}>{plano === "episodio" ? "O episódio" : "A temporada"} de {n.titulo} foi desbloqueado.</Text>
        <View style={{ alignSelf: "stretch", gap: 10, marginTop: 12 }}>
          <Botao titulo="Continuar assistindo" onPress={() => r.replace({ pathname: "/assistir/[slug]/[ep]", params: { slug, ep: String(n.gratis + 1) } })} />
          <Botao titulo="Voltar ao início" variante="contorno" onPress={() => r.replace("/(tabs)")} />
        </View>
      </View>
    </SafeAreaView>
  );
}
