import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { s } from "../../src/componentes/ui";
import { formataReais } from "../../src/lib/dados";
import { financeiro } from "../../src/lib/mocksAdmin";
import { cor, raio } from "../../src/lib/tema";

export default function Financeiro() {
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Financeiro" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <View style={{ backgroundColor: cor.marcaSoft, borderRadius: raio.lg, padding: 18 }}>
          <Text style={{ color: cor.mudo }}>Receita do mês</Text>
          <Text style={{ color: cor.texto, fontSize: 32, fontWeight: "900" }}>{formataReais(financeiro.receitaMes)}</Text>
          <Text style={s.mudo}>Reembolsos: {formataReais(financeiro.reembolsos)}</Text>
        </View>
        <Text style={s.h2}>Repasses a criadores</Text>
        {financeiro.repasses.map((x) => (
          <View key={x.criador} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 12 }}>
            <View style={{ flex: 1 }}><Text style={{ color: cor.texto, fontWeight: "700" }}>{x.criador}</Text><Text style={s.mudo}>{formataReais(x.valor)}</Text></View>
            <Selo texto={x.status} tom={x.status === "Pago" ? "ok" : "aviso"} />
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
