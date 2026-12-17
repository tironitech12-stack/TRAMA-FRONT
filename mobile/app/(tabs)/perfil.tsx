import { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Botao, s } from "../../src/componentes/ui";
import { lerCompras } from "../../src/lib/compras";
import { cor, raio } from "../../src/lib/tema";

export default function Perfil() {
  const [n, setN] = useState(0);
  const carregar = () => lerCompras().then((c) => setN(c.length));
  useEffect(() => { carregar(); }, []);
  return (
    <SafeAreaView style={s.tela} edges={["top"]}>
      <Text style={[s.h1, { padding: 16 }]}>Perfil</Text>
      <View style={{ margin: 16, padding: 16, backgroundColor: cor.surface, borderRadius: raio.md, borderWidth: 1, borderColor: cor.borda, gap: 6 }}>
        <Text style={{ color: cor.texto, fontWeight: "700", fontSize: 18 }}>Minhas compras</Text>
        <Text style={s.mudo}>{n ? `${n} desbloqueio(s) neste aparelho` : "Nenhuma compra ainda."}</Text>
      </View>
      <View style={{ marginHorizontal: 16 }}>
        <Botao titulo="Limpar compras de teste" variante="contorno" onPress={async () => { await AsyncStorage.removeItem("trama:comprados"); carregar(); }} />
      </View>
    </SafeAreaView>
  );
}
