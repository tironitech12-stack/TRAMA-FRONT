import { useState } from "react";
import { ScrollView, View, Text, TextInput, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo, Selo } from "../../src/componentes/Cabecalho";
import { s } from "../../src/componentes/ui";
import { usuarios } from "../../src/lib/mocksAdmin";
import { cor, raio } from "../../src/lib/tema";

export default function Usuarios() {
  const [q, setQ] = useState("");
  const [susp, setSusp] = useState<Record<string, boolean>>({});
  const lista = usuarios.filter((u) => `${u.nome} ${u.email}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Usuários" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }} keyboardShouldPersistTaps="handled">
        <TextInput value={q} onChangeText={setQ} placeholder="Buscar por nome ou e-mail" placeholderTextColor={cor.mudo} style={{ height: 48, paddingHorizontal: 14, color: cor.texto, backgroundColor: cor.surface2, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda }} />
        {lista.map((u) => {
          const suspenso = susp[u.id] ?? u.status === "Suspenso";
          return (
            <View key={u.id} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 12 }}>
              <View style={{ flex: 1 }}><Text style={{ color: cor.texto, fontWeight: "800" }}>{u.nome}</Text><Text style={s.mudo}>{u.email} • {u.papel}</Text></View>
              <Pressable onPress={() => setSusp({ ...susp, [u.id]: !suspenso })}><Selo texto={suspenso ? "Suspenso" : "Ativo"} tom={suspenso ? "perigo" : "ok"} /></Pressable>
            </View>
          );
        })}
        <Text style={s.mudo}>Toque no status para suspender ou reativar (simulação).</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
