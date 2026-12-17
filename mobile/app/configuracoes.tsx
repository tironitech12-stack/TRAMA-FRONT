import { ScrollView, View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Href, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo } from "../src/componentes/Cabecalho";
import { s } from "../src/componentes/ui";
import { sair } from "../src/lib/sessao";
import { cor, raio } from "../src/lib/tema";

type I = { rotulo: string; icone: keyof typeof Ionicons.glyphMap; href?: Href };
const grupos: { titulo: string; itens: I[] }[] = [
  { titulo: "Conta", itens: [{ rotulo: "Editar perfil", icone: "person-outline" }, { rotulo: "E-mail e senha", icone: "lock-closed-outline", href: "/recuperar" }, { rotulo: "Idioma", icone: "globe-outline" }] },
  { titulo: "Privacidade", itens: [{ rotulo: "Conta privada", icone: "shield-checkmark-outline" }, { rotulo: "Quem pode enviar mensagens", icone: "chatbubble-outline" }, { rotulo: "Bloqueados", icone: "ban-outline" }] },
  { titulo: "Preferências", itens: [{ rotulo: "Notificações", icone: "notifications-outline", href: "/notificacoes" }, { rotulo: "Reprodução automática", icone: "play-outline" }, { rotulo: "Legendas e acessibilidade", icone: "text-outline" }] },
  { titulo: "Pagamentos", itens: [{ rotulo: "Compras", icone: "cart-outline", href: "/(tabs)/perfil" }, { rotulo: "Métodos de pagamento", icone: "card-outline" }] },
  { titulo: "Suporte", itens: [{ rotulo: "Central de ajuda", icone: "help-circle-outline" }, { rotulo: "Termos e privacidade", icone: "document-text-outline", href: "/termos" }] },
];

export default function Configuracoes() {
  const r = useRouter();
  return (
    <SafeAreaView style={s.tela}>
      <Topo titulo="Configurações" voltar />
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }}>
        {grupos.map((g) => (
          <View key={g.titulo} style={{ marginTop: 14, paddingHorizontal: 16 }}>
            <Text style={{ color: cor.mudo, fontWeight: "800", letterSpacing: 1, marginBottom: 8 }}>{g.titulo.toUpperCase()}</Text>
            <View style={{ backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, overflow: "hidden" }}>
              {g.itens.map((i, k) => (
                <Pressable key={i.rotulo} onPress={() => i.href && r.push(i.href)} style={{ flexDirection: "row", alignItems: "center", gap: 14, height: 54, paddingHorizontal: 14, borderTopWidth: k ? 1 : 0, borderTopColor: cor.borda }}>
                  <Ionicons name={i.icone} size={22} color="#a78bfa" />
                  <Text style={{ flex: 1, color: cor.texto, fontSize: 16, fontWeight: "500" }}>{i.rotulo}</Text>
                  <Ionicons name="chevron-forward" size={18} color={cor.mudo} />
                </Pressable>
              ))}
            </View>
          </View>
        ))}
        <Pressable onPress={async () => { await sair(); r.replace("/entrar"); }} style={{ margin: 16, height: 54, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, flexDirection: "row", gap: 10, alignItems: "center", justifyContent: "center" }}>
          <Ionicons name="log-out-outline" size={22} color={cor.perigo} /><Text style={{ color: cor.perigo, fontWeight: "700", fontSize: 17 }}>Sair da conta</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
