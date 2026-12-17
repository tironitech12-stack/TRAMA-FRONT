import { View, Text } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, Logo, s } from "../src/componentes/ui";
import { cor } from "../src/lib/tema";
import { img } from "../src/lib/imagens";

export default function Abertura() {
  const r = useRouter();
  return (
    <SafeAreaView style={s.tela}>
      <Image source={img("hero-feira.jpg")} style={{ height: 380, marginHorizontal: 16, borderRadius: 22, marginTop: 24 }} contentFit="cover" />
      <View style={{ padding: 24, gap: 14, flex: 1, justifyContent: "flex-end" }}>
        <Logo tamanho={34} />
        <Text style={{ color: cor.texto, fontSize: 28, fontWeight: "800" }}>Sua próxima novela começa aqui</Text>
        <Text style={{ color: cor.mudo, fontSize: 16 }}>Toda história tem um próximo episódio.</Text>
        <Botao titulo="Começar" onPress={() => r.replace("/(tabs)")} />
        <Botao titulo="Pular" variante="texto" onPress={() => r.replace("/(tabs)")} />
      </View>
    </SafeAreaView>
  );
}
