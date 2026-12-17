import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { s } from "../../src/componentes/ui";
import { novelas } from "../../src/lib/dados";
import { img } from "../../src/lib/imagens";
import { cor, raio } from "../../src/lib/tema";

type Msg = { meu: boolean; texto?: string; hora: string; teaser?: boolean };

export default function ChatCriador() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const r = useRouter();
  const c = novelas.find((n) => n.criador.handle === handle)?.criador;
  const [msgs, setMsgs] = useState<Msg[]>([
    { meu: true, texto: "Oi! Quando sai o próximo episódio da feira? 😂", hora: "14:26" },
    { meu: false, texto: "Amanhã às 19h! O Zé Limão se meteu em outra confusão.", hora: "14:29" },
    { meu: false, teaser: true, hora: "14:30" },
    { meu: true, texto: "Vou estar aqui!", hora: "14:32 ✓✓" },
  ]);
  const [t, setT] = useState("");
  if (!c) return <Redirect href="/(tabs)" />;
  const enviar = () => { if (!t.trim()) return; setMsgs([...msgs, { meu: true, texto: t.trim(), hora: "agora" }]); setT(""); };
  return (
    <SafeAreaView style={s.tela}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, padding: 10, borderBottomWidth: 1, borderBottomColor: cor.borda }}>
        <Pressable onPress={() => r.back()} accessibilityLabel="Voltar"><Ionicons name="arrow-back" size={26} color={cor.texto} /></Pressable>
        <Image source={img(c.avatar.replace(/^\/img\//, ""))} style={{ width: 46, height: 46, borderRadius: 23 }} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 17 }}>{c.nome} {c.verificado ? "✔" : ""}</Text>
          <Text style={s.mudo}>Criador</Text>
        </View>
        <Ionicons name="ellipsis-vertical" size={22} color={cor.texto} />
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 12, gap: 10 }}>
          <Text style={{ color: cor.mudo, textAlign: "center" }}>Hoje</Text>
          {msgs.map((m, i) =>
            m.teaser ? (
              <View key={i} style={{ width: "82%", borderRadius: 20, overflow: "hidden", borderWidth: 1, borderColor: cor.borda, backgroundColor: cor.surface2 }}>
                <Image source={img("teaser-feira.jpg")} style={{ height: 120 }} contentFit="cover" />
                <Text style={{ color: cor.texto, padding: 12, fontWeight: "600" }}>Ep. 09 • Teaser   00:15</Text>
              </View>
            ) : (
              <View key={i} style={{ maxWidth: "78%", alignSelf: m.meu ? "flex-end" : "flex-start", backgroundColor: m.meu ? cor.marca : cor.surface2, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10 }}>
                <Text style={{ color: cor.texto, fontSize: 16 }}>{m.texto}</Text>
                <Text style={{ color: m.meu ? "#ffffffb0" : cor.mudo, fontSize: 11, alignSelf: "flex-end" }}>{m.hora}</Text>
              </View>
            ),
          )}
        </ScrollView>
        <View style={{ flexDirection: "row", gap: 8, alignItems: "center", margin: 10, padding: 6, backgroundColor: cor.surface, borderRadius: raio.lg, borderWidth: 1, borderColor: cor.borda }}>
          <Ionicons name="attach" size={24} color={cor.mudo} style={{ marginLeft: 6 }} />
          <TextInput value={t} onChangeText={setT} placeholder="Digite uma mensagem..." placeholderTextColor={cor.mudo} onSubmitEditing={enviar} style={{ flex: 1, height: 44, color: cor.texto, backgroundColor: cor.surface2, borderRadius: 22, paddingHorizontal: 14 }} />
          <Pressable onPress={enviar} accessibilityLabel="Enviar" style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: cor.marca, alignItems: "center", justifyContent: "center" }}><Ionicons name="send" size={20} color="#fff" /></Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
