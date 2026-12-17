import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo } from "../../src/componentes/Cabecalho";
import { s } from "../../src/componentes/ui";
import { formataNumero } from "../../src/lib/dados";
import { cor, raio } from "../../src/lib/tema";

const dias = [38, 52, 44, 70, 64, 88, 96];
export default function Analytics() {
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Analytics" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14 }}>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {[["Views (7 dias)", formataNumero(48200)], ["Tempo médio", "1:48"], ["Conclusão", "72%"]].map(([t, v]) => (
            <View key={t} style={{ flex: 1, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 10, alignItems: "center" }}>
              <Text style={{ color: cor.mudo, fontSize: 12 }}>{t}</Text><Text style={{ color: cor.texto, fontWeight: "800", fontSize: 18 }}>{v}</Text>
            </View>
          ))}
        </View>
        <Text style={s.h2}>Visualizações por dia</Text>
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 8, height: 140, backgroundColor: cor.surface, borderRadius: raio.md, padding: 12, borderWidth: 1, borderColor: cor.borda }}>
          {dias.map((v, i) => <View key={i} style={{ flex: 1, height: `${v}%`, backgroundColor: cor.marca, borderRadius: 6 }} />)}
        </View>
        <Text style={s.mudo}>Dados de exemplo. Os números reais virão do back-end.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
