import { View, Text } from "react-native";
import { Image } from "expo-image";
import { SafeAreaView } from "react-native-safe-area-context";
import { s } from "../../src/componentes/ui";
import { cor } from "../../src/lib/tema";
import { img } from "../../src/lib/imagens";

export default function Seguindo() {
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Text style={[s.h1, { padding: 16 }]}>Seguindo</Text>
      <View style={{ alignItems: "center", gap: 12, padding: 24 }}>
        <Image source={img("lista-vazia.jpg")} style={{ width: 220, height: 220, borderRadius: 22 }} contentFit="cover" />
        <Text style={{ color: cor.texto, fontSize: 20, fontWeight: "800" }}>Você ainda não segue nada</Text>
        <Text style={{ color: cor.mudo, textAlign: "center" }}>Siga criadores e salve novelas para ver tudo aqui.</Text>
      </View>
    </SafeAreaView>
  );
}
