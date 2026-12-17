import { useCallback, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Href, useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Botao, s } from "../../src/componentes/ui";
import { lerCompras } from "../../src/lib/compras";
import { lerSessao, Sessao } from "../../src/lib/sessao";
import { cor, raio } from "../../src/lib/tema";

export default function Perfil() {
  const r = useRouter();
  const [n, setN] = useState(0);
  const [sessao, setSessao] = useState<Sessao>(null);
  useFocusEffect(useCallback(() => { lerCompras().then((c) => setN(c.length)); lerSessao().then(setSessao); }, []));
  const Linha = ({ icone, rotulo, href }: { icone: keyof typeof Ionicons.glyphMap; rotulo: string; href: Href }) => (
    <Pressable onPress={() => r.push(href)} style={{ flexDirection: "row", alignItems: "center", gap: 14, height: 54, paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: cor.borda }}>
      <Ionicons name={icone} size={22} color="#a78bfa" /><Text style={{ flex: 1, color: cor.texto, fontSize: 16 }}>{rotulo}</Text><Ionicons name="chevron-forward" size={18} color={cor.mudo} />
    </Pressable>
  );
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Text style={[s.h1, { padding: 16 }]}>Perfil</Text>
        <View style={{ marginHorizontal: 16, padding: 16, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, gap: 4 }}>
          <Text style={{ color: cor.texto, fontWeight: "800", fontSize: 18 }}>{sessao ? sessao.nome : "Visitante"}</Text>
          <Text style={s.mudo}>{sessao ? sessao.email : "Entre para salvar sua lista e suas compras."}</Text>
          <Text style={s.mudo}>{n ? `${n} desbloqueio(s) neste aparelho` : "Nenhuma compra ainda."}</Text>
        </View>
        {!sessao && (
          <View style={{ margin: 16, gap: 10 }}>
            <Botao titulo="Entrar" onPress={() => r.push("/entrar")} />
            <Botao titulo="Criar conta" variante="contorno" onPress={() => r.push("/cadastrar")} />
          </View>
        )}
        <View style={{ margin: 16, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, overflow: "hidden" }}>
          <Linha icone="notifications-outline" rotulo="Notificações" href="/notificacoes" />
          <Linha icone="chatbubble-outline" rotulo="Mensagens do criador" href="/c/universodafeira" />
          <Linha icone="settings-outline" rotulo="Configurações" href="/configuracoes" />
        </View>
        <View style={{ marginHorizontal: 16, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, overflow: "hidden" }}>
          <Linha icone="film-outline" rotulo="Área do criador (Studio)" href="/studio" />
          <Linha icone="shield-checkmark-outline" rotulo="Administração" href="/admin" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
