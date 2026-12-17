import { ColorValue } from "react-native";
import { Redirect, Tabs, useSegments } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSessao } from "../../src/lib/sessao";
import { cor } from "../../src/lib/tema";

const ic = (n: keyof typeof Ionicons.glyphMap) => ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={n} color={color as string} size={size} />;

export default function AdminLayout() {
  const { sessao, pronto } = useSessao();
  const seg = useSegments() as string[];
  if (pronto && seg[1] !== "entrar" && sessao?.papel !== "admin") return <Redirect href="/admin/entrar" />;
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: cor.marca, tabBarInactiveTintColor: cor.texto,
      tabBarStyle: { backgroundColor: cor.bg, borderTopColor: cor.borda, height: 64, paddingTop: 6 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: "600", paddingBottom: 8 }, sceneStyle: { backgroundColor: cor.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: "Painel", tabBarIcon: ic("speedometer-outline") }} />
      <Tabs.Screen name="denuncias" options={{ title: "Denúncias", tabBarIcon: ic("flag-outline") }} />
      <Tabs.Screen name="criadores" options={{ title: "Criadores", tabBarIcon: ic("people-outline") }} />
      <Tabs.Screen name="usuarios" options={{ title: "Usuários", tabBarIcon: ic("person-outline") }} />
      <Tabs.Screen name="financeiro" options={{ title: "Financeiro", tabBarIcon: ic("wallet-outline") }} />
      <Tabs.Screen name="entrar" options={{ href: null, tabBarStyle: { display: "none" } }} />
    </Tabs>
  );
}
