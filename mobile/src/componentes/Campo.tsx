import { useState } from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";
import { cor, raio } from "../lib/tema";

type P = TextInputProps & { rotulo: string; erro?: string | null };

// Rótulo sempre visível; erro só aparece depois de sair do campo.
export function Campo({ rotulo, erro, ...rest }: P) {
  const [tocado, setTocado] = useState(false);
  const mostra = tocado && !!erro;
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: cor.texto, fontWeight: "600" }}>{rotulo}</Text>
      <TextInput
        {...rest}
        onBlur={(e) => { setTocado(true); rest.onBlur?.(e); }}
        placeholderTextColor={cor.mudo}
        style={{ height: 50, paddingHorizontal: 14, color: cor.texto, backgroundColor: cor.surface2, borderRadius: raio.md, borderWidth: 1, borderColor: mostra ? cor.perigo : cor.borda }}
      />
      {mostra && <Text style={{ color: cor.perigo, fontSize: 13 }}>{erro}</Text>}
    </View>
  );
}
