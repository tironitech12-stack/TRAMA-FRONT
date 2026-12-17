import { useState } from "react";
import { Text } from "react-native";
import { useRouter } from "expo-router";
import { Botao } from "../../src/componentes/ui";
import { Campo } from "../../src/componentes/Campo";
import { TelaForm } from "../../src/componentes/Formulario";
import { emailValido, entrar } from "../../src/lib/sessao";
import { cor } from "../../src/lib/tema";

export default function EntrarAdmin() {
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const ok = emailValido(email) && senha.length >= 8 && codigo.length === 6;
  return (
    <TelaForm titulo="Administração" sub="Acesso restrito à equipe TRAMA.">
      <Campo rotulo="E-mail corporativo" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={emailValido(email) ? null : "Digite um e-mail válido."} />
      <Campo rotulo="Senha" value={senha} onChangeText={setSenha} secureTextEntry erro={senha.length >= 8 ? null : "A senha tem pelo menos 8 caracteres."} />
      <Campo rotulo="Código de verificação (6 dígitos)" value={codigo} onChangeText={setCodigo} keyboardType="number-pad" maxLength={6} erro={codigo.length === 6 ? null : "Informe os 6 dígitos."} />
      <Botao titulo="Entrar" style={!ok ? { opacity: 0.4 } : undefined} onPress={async () => { if (ok) { await entrar("admin", email); r.replace("/admin"); } }} />
      <Text style={{ color: cor.mudo, fontSize: 12, textAlign: "center" }}>Simulação: qualquer e-mail, senha de 8+ caracteres e 6 dígitos entram. A validação real virá com o back-end.</Text>
    </TelaForm>
  );
}
