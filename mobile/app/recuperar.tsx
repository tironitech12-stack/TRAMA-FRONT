import { useState } from "react";
import { Text } from "react-native";
import { Botao } from "../src/componentes/ui";
import { Campo } from "../src/componentes/Campo";
import { TelaForm } from "../src/componentes/Formulario";
import { emailValido } from "../src/lib/sessao";
import { cor } from "../src/lib/tema";

export default function Recuperar() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);
  return (
    <TelaForm titulo="Esqueceu a senha?" sub="Enviaremos um link para você criar uma nova.">
      <Campo rotulo="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" erro={emailValido(email) ? null : "Digite um e-mail válido."} />
      {enviado && <Text style={{ color: cor.sucesso }}>Se o e-mail existir, você receberá o link em instantes.</Text>}
      <Botao titulo="Enviar link" style={!emailValido(email) ? { opacity: 0.4 } : undefined} onPress={() => emailValido(email) && setEnviado(true)} />
    </TelaForm>
  );
}
