import { ScrollView, View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo } from "../../src/componentes/Cabecalho";
import { s } from "../../src/componentes/ui";
import { formataNumero, formataReais } from "../../src/lib/dados";
import { criadoresPendentes, denuncias, financeiro } from "../../src/lib/mocksAdmin";
import { sair } from "../../src/lib/sessao";
import { cor, raio } from "../../src/lib/tema";

export default function AdminPainel() {
  const r = useRouter();
  const cards = [
    ["Usuários", formataNumero(18420)], ["Novelas", "128"], ["Denúncias abertas", String(denuncias.length)],
    ["Criadores pendentes", String(criadoresPendentes.length)], ["Receita do mês", formataReais(financeiro.receitaMes)], ["Repasses pendentes", formataReais(financeiro.repassesPendentes)],
  ];
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Administração" direita={<Pressable onPress={async () => { await sair(); r.replace("/admin/entrar"); }}><Text style={{ color: cor.mudo }}>Sair</Text></Pressable>} />
      <ScrollView contentContainerStyle={{ padding: 16, flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
        {cards.map(([t, v]) => (
          <View key={t} style={{ width: "48%", backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 14 }}>
            <Text style={{ color: cor.mudo, fontSize: 12 }}>{t}</Text>
            <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 22, marginTop: 4 }}>{v}</Text>
          </View>
        ))}
        <Text style={{ color: cor.mudo, width: "100%", marginTop: 8 }}>Números de exemplo. Os reais virão do back-end.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
