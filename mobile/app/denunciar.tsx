import { useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, s } from "../src/componentes/ui";
import { cor, raio } from "../src/lib/tema";

const motivos = ["Conteúdo impróprio", "Violência", "Direitos autorais", "Informação falsa", "Outro"];

export default function Denunciar() {
  const { slug, ep } = useLocalSearchParams<{ slug: string; ep: string }>();
  const r = useRouter();
  const [m, setM] = useState<string | null>(null);
  const [txt, setTxt] = useState("");
  const [enviado, setEnviado] = useState(false);
  return (
    <SafeAreaView style={s.tela}>
      <View style={{ padding: 16, gap: 12 }}>
        <Text style={s.h1}>Denunciar episódio</Text>
        <Text style={s.mudo}>{slug} • ep. {ep}</Text>
        {enviado ? (
          <>
            <Text style={{ color: cor.sucesso, fontWeight: "700" }}>Denúncia enviada. Obrigado por ajudar a TRAMA.</Text>
            <Botao titulo="Voltar" onPress={() => r.back()} />
          </>
        ) : (
          <>
            {motivos.map((x) => (
              <Pressable key={x} onPress={() => setM(x)} style={{ padding: 14, borderRadius: raio.md, borderWidth: 1.5, borderColor: m === x ? cor.marca : cor.borda, backgroundColor: m === x ? cor.marcaSoft : cor.surface }}>
                <Text style={{ color: cor.texto, fontWeight: "600" }}>{x}</Text>
              </Pressable>
            ))}
            <TextInput value={txt} onChangeText={setTxt} multiline placeholder="Detalhes (opcional)" placeholderTextColor={cor.mudo} style={{ minHeight: 90, color: cor.texto, backgroundColor: cor.surface2, borderRadius: raio.md, padding: 12, textAlignVertical: "top" }} />
            <Botao titulo="Enviar denúncia" onPress={() => m && setEnviado(true)} style={!m ? { opacity: 0.4 } : undefined} />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
