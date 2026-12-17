import { useState } from "react";
import { Text, Pressable, View } from "react-native";
import { Link, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Botao } from "../src/componentes/ui";
import { Campo } from "../src/componentes/Campo";
import { TelaForm } from "../src/componentes/Formulario";
import { emailValido, entrar } from "../src/lib/sessao";
import { cor } from "../src/lib/tema";

export default function Cadastrar() {
  const r = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [idade, setIdade] = useState(false);
  const ok = nome.trim().length >= 2 && emailValido(email) && senha.length >= 8 && idade;
  return (
    <TelaForm titulo="Criar conta" sub="Assista, salve e siga seus criadores favoritos.">
      <Campo rotulo="Nome" value={nome} onChangeText={setNome} erro={nome.trim().length >= 2 ? null : "Informe seu nome."} />
      <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={emailValido(email) ? null : "Digite um e-mail válido."} />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={senha.length >= 8 ? null : "Use pelo menos 8 caracteres."} />
      <Pressable onPress={() => setIdade(!idade)} style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
        <Ionicons name={idade ? "checkbox" : "square-outline"} size={24} color={idade ? cor.marca : cor.mudo} />
        <Text style={{ color: cor.texto, flex: 1 }}>Tenho 18 anos ou mais, ou autorização de um responsável.</Text>
      </Pressable>
      <Botao titulo="Criar conta" style={!ok ? { opacity: 0.4 } : undefined} onPress={async () => { if (ok) { await entrar("espectador", email, nome); r.replace("/(tabs)"); } }} />
      <Text style={{ color: cor.mudo, textAlign: "center" }}>Já tem conta? <Link href="/entrar" style={{ color: cor.marca, fontWeight: "700" }}>Entrar</Link></Text>
    </TelaForm>
  );
}
