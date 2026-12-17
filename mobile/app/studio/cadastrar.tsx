import { useState } from "react";
import { Text, View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Botao } from "../../src/componentes/ui";
import { Campo } from "../../src/componentes/Campo";
import { TelaForm } from "../../src/componentes/Formulario";
import { emailValido, entrar } from "../../src/lib/sessao";
import { cor, raio } from "../../src/lib/tema";

const etapas = ["Perfil", "Direitos", "Recebimentos"];

function Marca({ marcado, onPress, texto }: { marcado: boolean; onPress: () => void; texto: string }) {
  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
      <Ionicons name={marcado ? "checkbox" : "square-outline"} size={24} color={marcado ? cor.marca : cor.mudo} />
      <Text style={{ color: cor.texto, flex: 1 }}>{texto}</Text>
    </Pressable>
  );
}

export default function CadastrarCriador() {
  const r = useRouter();
  const [e, setE] = useState(0);
  const [nome, setNome] = useState(""); const [handle, setHandle] = useState(""); const [email, setEmail] = useState(""); const [senha, setSenha] = useState("");
  const [bio, setBio] = useState("");
  const [d1, setD1] = useState(false); const [d2, setD2] = useState(false); const [d3, setD3] = useState(false);
  const [doc, setDoc] = useState(""); const [pix, setPix] = useState("");
  const ok = [
    nome.trim().length >= 2 && /^[a-z0-9_]{3,20}$/.test(handle) && emailValido(email) && senha.length >= 8,
    d1 && d2 && d3,
    doc.replace(/\D/g, "").length >= 11 && pix.trim().length >= 5,
  ];
  return (
    <TelaForm titulo="Comece a criar" sub={`Etapa ${e + 1} de 3 • ${etapas[e]}`}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        {etapas.map((x, i) => <View key={x} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: i <= e ? cor.marca : cor.borda }} />)}
      </View>
      {e === 0 && <>
        <Campo rotulo="Nome do canal" value={nome} onChangeText={setNome} erro={nome.trim().length >= 2 ? null : "Informe o nome do canal."} />
        <Campo rotulo="Usuário (@)" value={handle} onChangeText={(v) => setHandle(v.toLowerCase())} autoCapitalize="none" erro={/^[a-z0-9_]{3,20}$/.test(handle) ? null : "3 a 20 letras minúsculas, números ou _."} />
        <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={emailValido(email) ? null : "Digite um e-mail válido."} />
        <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={senha.length >= 8 ? null : "Use pelo menos 8 caracteres."} />
        <Campo rotulo="Sobre o canal (opcional)" value={bio} onChangeText={setBio} multiline />
      </>}
      {e === 1 && <>
        <Marca marcado={d1} onPress={() => setD1(!d1)} texto="Sou o autor ou tenho os direitos de todo o conteúdo que publicar." />
        <Marca marcado={d2} onPress={() => setD2(!d2)} texto="Vou marcar conteúdo feito com IA e a classificação indicativa correta." />
        <Marca marcado={d3} onPress={() => setD3(!d3)} texto="Li e aceito os Termos do Criador e as regras de moderação." />
      </>}
      {e === 2 && <>
        <Campo rotulo="CPF ou CNPJ" value={doc} onChangeText={setDoc} keyboardType="number-pad" erro={doc.replace(/\D/g, "").length >= 11 ? null : "Informe um CPF ou CNPJ válido."} />
        <Campo rotulo="Chave Pix para receber" value={pix} onChangeText={setPix} autoCapitalize="none" erro={pix.trim().length >= 5 ? null : "Informe sua chave Pix."} />
        <Text style={{ color: cor.mudo, backgroundColor: cor.surface, padding: 12, borderRadius: raio.md }}>Seu canal passa por uma análise rápida antes de publicar. Os dados de recebimento só serão usados nos repasses.</Text>
      </>}
      <Botao
        titulo={e < 2 ? "Continuar" : "Criar canal"}
        style={!ok[e] ? { opacity: 0.4 } : undefined}
        onPress={async () => { if (!ok[e]) return; if (e < 2) setE(e + 1); else { await entrar("criador", email, nome); r.replace("/studio"); } }}
      />
      {e > 0 && <Botao titulo="Voltar" variante="texto" onPress={() => setE(e - 1)} />}
    </TelaForm>
  );
}
