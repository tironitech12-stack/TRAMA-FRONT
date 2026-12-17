import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { cor } from "../src/lib/tema";

export default function Raiz() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cor.bg }, animation: "slide_from_right" }} />
    </>
  );
}
