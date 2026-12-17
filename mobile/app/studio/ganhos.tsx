import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { Botao, s } from "../../src/componentes/ui";
import { formataReais } from "../../src/lib/dados";
import { cor, raio } from "../../src/lib/tema";

const linhas = [["Temporada completa • Confusão na Feira", 14900, "Hoje"], ["Episódio 04 • Confusão na Feira", 290, "Hoje"], ["Temporada completa • Drama no Mercadinho", 11900, "Ontem"]] as const;
export default function Ganhos() {
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Ganhos" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={{ backgroundColor: cor.marcaSoft, borderRadius: raio.lg, padding: 18, gap: 4 }}>
          <Text style={{ color: cor.mudo }}>Saldo disponível</Text>
          <Text style={{ color: cor.texto, fontSize: 34, fontWeight: "900" }}>{formataReais(184230)}</Text>
          <Text style={s.mudo}>A receber no próximo repasse: dia 10</Text>
        </View>
        <Botao titulo="Solicitar repasse via Pix" onPress={() => {}} />
        <Text style={[s.h2, { marginTop: 8 }]}>Vendas recentes</Text>
        {linhas.map(([t, v, d]) => (
          <View key={t} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 12 }}>
            <View style={{ flex: 1 }}><Text style={{ color: cor.texto, fontWeight: "700" }}>{t}</Text><Text style={s.mudo}>{d}</Text></View>
            <Selo texto={formataReais(v)} tom="ok" />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
