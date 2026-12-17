import { useState } from "react";
import { ScrollView, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { Botao, s } from "../../src/componentes/ui";
import { denuncias } from "../../src/lib/mocksAdmin";
import { cor, raio } from "../../src/lib/tema";

export default function Denuncias() {
  const [res, setRes] = useState<Record<string, string>>({});
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Denúncias" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        {denuncias.map((d) => (
          <View key={d.id} style={{ backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 14, gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={s.mudo}>{d.id} • {d.data}</Text><Selo texto={res[d.id] ?? d.motivo} tom={res[d.id] ? "ok" : "aviso"} /></View>
            <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 16 }}>{d.alvo}</Text>
            <Text style={s.mudo}>Denunciado por {d.por}</Text>
            {!res[d.id] && (
              <View style={{ flexDirection: "row", gap: 8, marginTop: 6 }}>
                <Botao titulo="Remover" style={{ flex: 1, height: 44 }} onPress={() => setRes({ ...res, [d.id]: "Removido" })} />
                <Botao titulo="Ignorar" variante="contorno" style={{ flex: 1, height: 44 }} onPress={() => setRes({ ...res, [d.id]: "Ignorada" })} />
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
