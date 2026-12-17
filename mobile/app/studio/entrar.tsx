import { useState } from "react";
import { Text } from "react-native";
import { Link, useRouter } from "expo-router";
import { Botao } from "../../src/componentes/ui";
import { Campo } from "../../src/componentes/Campo";
import { TelaForm } from "../../src/componentes/Formulario";
import { emailValido, entrar } from "../../src/lib/sessao";
import { cor } from "../../src/lib/tema";

export default function EntrarCriador() {
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const ok = emailValido(email) && senha.length >= 8;
  return (
    <TelaForm titulo="TRAMA Studio" sub="Entre para gerenciar suas novelas, episódios e ganhos.">
      <Campo rotulo="E-mail do criador" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={emailValido(email) ? null : "Digite um e-mail válido."} />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={senha.length >= 8 ? null : "A senha tem pelo menos 8 caracteres."} />
      <Botao titulo="Entrar no Studio" style={!ok ? { opacity: 0.4 } : undefined} onPress={async () => { if (ok) { await entrar("criador", email); r.replace("/studio"); } }} />
      <Text style={{ color: cor.mudo, textAlign: "center" }}>Quer publicar novelas? <Link href="/studio/cadastrar" style={{ color: cor.marca, fontWeight: "700" }}>Comece a criar</Link></Text>
    </TelaForm>
  );
}
