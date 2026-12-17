import { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Logo, s } from "./ui";
import { cor } from "../lib/tema";

export function TelaForm({ titulo, sub, children, voltar = true }: { titulo: string; sub?: string; children: ReactNode; voltar?: boolean }) {
  const r = useRouter();
  return (
    <SafeAreaView style={s.tela}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
          {voltar && <Pressable onPress={() => r.back()} accessibilityLabel="Voltar" style={{ alignSelf: "flex-start" }}><Ionicons name="arrow-back" size={24} color={cor.texto} /></Pressable>}
          <Logo />
          <Text style={s.h1}>{titulo}</Text>
          {sub && <Text style={{ color: cor.mudo }}>{sub}</Text>}
          <View style={{ gap: 14, marginTop: 6 }}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
