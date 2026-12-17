import { ColorValue } from "react-native";
import { Redirect, Tabs, useSegments } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSessao } from "../../src/lib/sessao";
import { cor } from "../../src/lib/tema";

const ic = (n: keyof typeof Ionicons.glyphMap) => ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={n} color={color as string} size={size} />;

export default function StudioLayout() {
  const { sessao, pronto } = useSessao();
  const seg = useSegments() as string[];
  const publica = seg[1] === "entrar" || seg[1] === "cadastrar";
  if (pronto && !publica && sessao?.papel !== "criador") return <Redirect href="/studio/entrar" />;
  return (
    <Tabs screenOptions={{
      headerShown: false, tabBarActiveTintColor: cor.marca, tabBarInactiveTintColor: cor.texto,
      tabBarStyle: { backgroundColor: cor.bg, borderTopColor: cor.borda, height: 64, paddingTop: 6 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: "600", paddingBottom: 8 }, sceneStyle: { backgroundColor: cor.bg },
    }}>
      <Tabs.Screen name="index" options={{ title: "Studio", tabBarIcon: ic("film-outline") }} />
      <Tabs.Screen name="novelas" options={{ title: "Novelas", tabBarIcon: ic("tv-outline") }} />
      <Tabs.Screen name="nova" options={{ title: "Publicar", tabBarIcon: ic("add-circle-outline") }} />
      <Tabs.Screen name="analytics" options={{ title: "Analytics", tabBarIcon: ic("bar-chart-outline") }} />
      <Tabs.Screen name="ganhos" options={{ title: "Ganhos", tabBarIcon: ic("cash-outline") }} />
      <Tabs.Screen name="entrar" options={{ href: null, tabBarStyle: { display: "none" } }} />
      <Tabs.Screen name="cadastrar" options={{ href: null, tabBarStyle: { display: "none" } }} />
      <Tabs.Screen name="novela/[slug]" options={{ href: null }} />
    </Tabs>
  );
}
