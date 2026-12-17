import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Topo } from "../src/componentes/Cabecalho";
import { s } from "../src/componentes/ui";
import { cor } from "../src/lib/tema";

export default function Termos() {
  return (
    <SafeAreaView style={s.tela}>
      <Topo titulo="Termos e privacidade" voltar />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={{ color: cor.aviso, fontWeight: "700" }}>Texto provisório, a ser revisado por um advogado antes do lançamento.</Text>
        <Text style={{ color: cor.texto, lineHeight: 22 }}>A TRAMA é uma plataforma de novelas curtas feitas com apoio de IA. Ao usar o app você concorda em respeitar os direitos autorais, a classificação indicativa e as regras de convivência.</Text>
        <Text style={{ color: cor.texto, lineHeight: 22 }}>Coletamos apenas os dados necessários para sua conta, compras e segurança. Você pode pedir a exclusão dos seus dados a qualquer momento (LGPD).</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
