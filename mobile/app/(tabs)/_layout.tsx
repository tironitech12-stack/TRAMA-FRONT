import { ColorValue } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { cor } from "../../src/lib/tema";

const icone = (nome: keyof typeof Ionicons.glyphMap) =>
  ({ color, size }: { color: ColorValue; size: number }) => <Ionicons name={nome} color={color as string} size={size} />;

export default function Abas() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: cor.marca,
        tabBarInactiveTintColor: cor.texto,
        tabBarStyle: { backgroundColor: cor.bg, borderTopColor: cor.borda, height: 64, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600", paddingBottom: 8 },
        sceneStyle: { backgroundColor: cor.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Início", tabBarIcon: icone("home-outline") }} />
      <Tabs.Screen name="descobrir" options={{ title: "Descobrir", tabBarIcon: icone("compass-outline") }} />
      <Tabs.Screen name="seguindo" options={{ title: "Seguindo", tabBarIcon: icone("layers-outline") }} />
      <Tabs.Screen name="perfil" options={{ title: "Perfil", tabBarIcon: icone("person-outline") }} />
    </Tabs>
  );
}
