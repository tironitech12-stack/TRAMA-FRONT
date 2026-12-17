import { useState } from "react";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { Botao, s } from "../../src/componentes/ui";
import { criadoresPendentes } from "../../src/lib/mocksAdmin";
import { cor, raio } from "../../src/lib/tema";

export default function Criadores() {
  const [res, setRes] = useState<Record<string, string>>({});
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Criadores" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={s.mudo}>Aprovação de novos canais</Text>
        {criadoresPendentes.map((c) => (
          <View key={c.id} style={{ backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 14, gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={{ color: cor.texto, fontWeight: "800", fontSize: 17 }}>{c.nome}</Text><Selo texto={res[c.id] ?? "Pendente"} tom={res[c.id] === "Aprovado" ? "ok" : res[c.id] ? "perigo" : "aviso"} /></View>
            <Text style={s.mudo}>@{c.handle} • {c.doc}</Text>
            <Text style={s.mudo}>Enviado: {c.enviado}</Text>
            {!res[c.id] && (
              <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                <Botao titulo="Aprovar" style={{ flex: 1, height: 44 }} onPress={() => setRes({ ...res, [c.id]: "Aprovado" })} />
                <Botao titulo="Recusar" variante="contorno" style={{ flex: 1, height: 44 }} onPress={() => setRes({ ...res, [c.id]: "Recusado" })} />
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
