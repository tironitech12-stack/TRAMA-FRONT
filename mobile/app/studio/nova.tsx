import { useState } from "react";
import { ScrollView, View, Text, Pressable, Switch, TextInput } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo } from "../../src/componentes/Cabecalho";
import { Botao, Chip, s } from "../../src/componentes/ui";
import { Campo } from "../../src/componentes/Campo";
import { img } from "../../src/lib/imagens";
import { cor, raio } from "../../src/lib/tema";

const generos = ["Comédia", "Drama", "Ficção", "Aventura"];
const idades = ["Livre", "10", "12", "14", "16", "18"];

export default function NovaNovela() {
  const r = useRouter();
  const [titulo, setTitulo] = useState("");
  const [genero, setGenero] = useState("Comédia");
  const [idade, setIdade] = useState("12");
  const [sinopse, setSinopse] = useState("");
  const [ia, setIa] = useState(true);
  const [feito, setFeito] = useState<null | "criada" | "rascunho">(null);
  if (feito) return (
    <SafeAreaView style={s.tela}>
      <View style={{ padding: 24, gap: 12, alignItems: "center", marginTop: 60 }}>
        <Text style={s.h1}>{feito === "criada" ? "Novela criada!" : "Rascunho salvo"}</Text>
        <Text style={s.mudo}>Simulação: em breve isso grava no back-end.</Text>
        <Botao titulo="Ver minhas novelas" onPress={() => r.replace("/studio/novelas")} />
      </View>
    </SafeAreaView>
  );
  const ok = titulo.trim().length >= 2 && sinopse.trim().length >= 20;
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Topo titulo="Nova novela" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", gap: 14 }}>
          <View style={{ width: 130, gap: 8 }}>
            <Image source={img("capa-mercadinho.jpg")} style={{ width: 130, height: 173, borderRadius: 16 }} contentFit="cover" />
            <Pressable style={{ height: 44, borderRadius: raio.md, borderWidth: 1, borderColor: cor.marca, alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#b79cff", fontWeight: "700" }}>Alterar capa</Text></Pressable>
          </View>
          <View style={{ flex: 1 }}><Campo rotulo="Título da novela" value={titulo} onChangeText={setTitulo} erro={titulo.trim().length >= 2 ? null : "Dê um título à novela."} /></View>
        </View>
        <Text style={{ color: cor.texto, fontWeight: "600" }}>Gênero</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{generos.map((g) => <Chip key={g} rotulo={g} ativo={g === genero} onPress={() => setGenero(g)} />)}</ScrollView>
        <Text style={{ color: cor.texto, fontWeight: "600" }}>Classificação indicativa</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{idades.map((g) => <Chip key={g} rotulo={g === "Livre" ? g : `${g} anos`} ativo={g === idade} onPress={() => setIdade(g)} />)}</ScrollView>
        <Campo rotulo="Sinopse" value={sinopse} onChangeText={setSinopse} multiline maxLength={500} erro={sinopse.trim().length >= 20 ? null : "Conte a história em pelo menos 20 caracteres."} />
        <Text style={{ color: cor.mudo, alignSelf: "flex-end" }}>{sinopse.length}/500</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: cor.texto, fontWeight: "700", fontSize: 17 }}>Produzida com IA</Text>
            <Text style={s.mudo}>Esta novela é criada com o apoio de inteligência artificial.</Text>
          </View>
          <Switch value={ia} onValueChange={setIa} trackColor={{ true: cor.marca, false: cor.borda }} />
        </View>
        <View style={{ backgroundColor: cor.surface, borderRadius: raio.md, padding: 14, borderWidth: 1, borderColor: cor.borda }}>
          <Text style={{ color: cor.texto, fontWeight: "800" }}>Declaração de direitos</Text>
          <Text style={{ color: cor.mudo, marginTop: 4 }}>Ao criar a novela, você declara que possui os direitos sobre a história, os personagens e os demais elementos da obra, ou que tem autorização para usá-los na TRAMA.</Text>
        </View>
        <Botao titulo="Criar novela" style={!ok ? { opacity: 0.4 } : undefined} onPress={() => ok && setFeito("criada")} />
        <Botao titulo="Salvar rascunho" variante="contorno" onPress={() => setFeito("rascunho")} />
      </ScrollView>
    </SafeAreaView>
  );
}
