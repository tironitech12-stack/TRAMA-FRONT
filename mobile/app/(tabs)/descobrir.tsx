import { useState } from "react";
import { ScrollView, View, Text, TextInput } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Chip, LinhaNovela, Secao, s } from "../../src/componentes/ui";
import { filtrosGenero, novelas } from "../../src/lib/dados";
import { cor, raio } from "../../src/lib/tema";

export default function Descobrir() {
  const [q, setQ] = useState("");
  const [g, setG] = useState<string>("Todos");
  const termo = q.trim().toLowerCase();
  const lista = novelas.filter((n) =>
    (g === "Todos" || n.genero === g) &&
    (!termo || `${n.titulo} ${n.sinopse} ${n.criador.nome}`.toLowerCase().includes(termo)));
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <Text style={[s.h1, { padding: 16 }]}>Descobrir</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginHorizontal: 16, paddingHorizontal: 14, height: 50, backgroundColor: cor.surface2, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda }}>
          <Ionicons name="search" size={20} color={cor.mudo} />
          <TextInput value={q} onChangeText={setQ} placeholder="Buscar novelas, personagens ou criadores" placeholderTextColor={cor.mudo} style={{ flex: 1, color: cor.texto }} />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 16, paddingTop: 14 }}>
          {filtrosGenero.map((f) => <Chip key={f} rotulo={f} ativo={f === g} onPress={() => setG(f)} />)}
        </ScrollView>
        <Secao titulo={termo ? "Resultados" : "Em alta na busca"}>
          <View style={{ gap: 12, paddingHorizontal: 16 }}>
            {lista.length ? lista.map((n) => <LinhaNovela key={n.slug} n={n} />) : <Text style={s.mudo}>Nada encontrado. Tente outro termo ou gênero.</Text>}
          </View>
        </Secao>
      </ScrollView>
    </SafeAreaView>
  );
}
