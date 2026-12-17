import { useState } from "react";
import { Text, Pressable } from "react-native";
import { Link, useRouter } from "expo-router";
import { Botao } from "../src/componentes/ui";
import { Campo } from "../src/componentes/Campo";
import { TelaForm } from "../src/componentes/Formulario";
import { emailValido, entrar } from "../src/lib/sessao";
import { cor } from "../src/lib/tema";

export default function Entrar() {
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const ok = emailValido(email) && senha.length >= 8;
  return (
    <TelaForm titulo="Entrar" sub="Continue de onde parou.">
      <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={emailValido(email) ? null : "Digite um e-mail válido."} />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={senha.length >= 8 ? null : "A senha tem pelo menos 8 caracteres."} />
      <Link href="/recuperar" style={{ color: cor.marca, fontWeight: "600" }}>Esqueci a senha</Link>
      <Botao titulo="Entrar" style={!ok ? { opacity: 0.4 } : undefined} onPress={async () => { if (ok) { await entrar("espectador", email); r.replace("/(tabs)"); } }} />
      <Text style={{ color: cor.mudo, textAlign: "center" }}>Ainda não tem conta? <Link href="/cadastrar" style={{ color: cor.marca, fontWeight: "700" }}>Criar conta</Link></Text>
      <Link href="/studio/entrar" style={{ color: cor.mudo, textAlign: "center" }}>Sou criador de conteúdo</Link>
    </TelaForm>
  );
}
