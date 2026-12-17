import { useState } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo } from "../src/componentes/Cabecalho";
import { s } from "../src/componentes/ui";
import { img } from "../src/lib/imagens";
import { cor, raio } from "../src/lib/tema";

type Tipo = "novela" | "interacao";
const itens: { grupo: string; tipo: Tipo; icone: keyof typeof Ionicons.glyphMap; img: string; avatar?: boolean; titulo: string; texto?: string; hora: string; novo?: boolean }[] = [
  { grupo: "Hoje", tipo: "novela", icone: "play-circle-outline", img: "feira-wide.jpg", titulo: "Confusão na Feira", texto: "O episódio 09 já está disponível!", hora: "Hoje, 14:32", novo: true },
  { grupo: "Hoje", tipo: "interacao", icone: "chatbubble-outline", img: "avatar-feira.jpg", avatar: true, titulo: "Universo da Feira respondeu seu comentário", texto: "“Zé Limão sempre se enrola! 😂”", hora: "Hoje, 11:07", novo: true },
  { grupo: "Hoje", tipo: "novela", icone: "film-outline", img: "caju-notif.jpg", titulo: "A Família Caju publicou um trailer", hora: "Hoje, 09:18", novo: true },
  { grupo: "Ontem", tipo: "interacao", icone: "person-add-outline", img: "avatar-pomba.jpg", avatar: true, titulo: "Bar do Zé Pomba começou a seguir você", hora: "Ontem, 20:41" },
  { grupo: "Ontem", tipo: "novela", icone: "notifications-outline", img: "capa-mercadinho.jpg", titulo: "Lembrete: seu episódio salvo de Drama no Mercadinho está te esperando!", hora: "Ontem, 16:20" },
  { grupo: "Ontem", tipo: "interacao", icone: "card-outline", img: "capa-feira.jpg", titulo: "Compra confirmada!", texto: "Você adquiriu o Pacote Premium TRAMA.", hora: "Ontem, 10:03" },
];
const abas = ["Todas", "Novelas", "Interações"] as const;

export default function Notificacoes() {
  const [aba, setAba] = useState<(typeof abas)[number]>("Todas");
  const f = itens.filter((i) => aba === "Todas" || (aba === "Novelas" ? i.tipo === "novela" : i.tipo === "interacao"));
  const grupos = [...new Set(f.map((i) => i.grupo))];
  return (
    <SafeAreaView style={s.tela}>
      <Topo titulo="Notificações" voltar />
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ flexDirection: "row", marginHorizontal: 16, borderWidth: 1, borderColor: cor.borda, borderRadius: raio.md, overflow: "hidden" }}>
          {abas.map((a) => (
            <Pressable key={a} onPress={() => setAba(a)} style={{ flex: 1, height: 46, alignItems: "center", justifyContent: "center", backgroundColor: aba === a ? cor.marca : "transparent" }}>
              <Text style={{ color: cor.texto, fontWeight: "700", fontSize: 16 }}>{a}</Text>
            </Pressable>
          ))}
        </View>
        {grupos.map((g) => (
          <View key={g} style={{ marginTop: 18, paddingHorizontal: 16, gap: 8 }}>
            <Text style={s.h2}>{g}</Text>
            {f.filter((i) => i.grupo === g).map((i, k) => (
              <View key={k} style={{ flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, padding: 8 }}>
                <Image source={img(i.img)} style={{ width: i.avatar ? 64 : 92, height: 64, borderRadius: i.avatar ? 32 : 10 }} contentFit="cover" />
                <Ionicons name={i.icone} size={24} color="#a78bfa" />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: cor.texto, fontWeight: "700" }}>{i.titulo}</Text>
                  {i.texto && <Text style={{ color: cor.texto, fontSize: 13 }}>{i.texto}</Text>}
                  <Text style={{ color: cor.mudo, fontSize: 12, marginTop: 2 }}>{i.hora}</Text>
                </View>
                {i.novo && <View accessibilityLabel="Não lida" style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: cor.marca }} />}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
