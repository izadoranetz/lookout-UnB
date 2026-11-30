import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { cores, espaco } from "../theme/tokens";

type EstadoListaProps =
  | { estado: "carregando"; mensagem: string }
  | { estado: "vazio"; mensagem?: string };

export default function EstadoLista({
  estado,
  mensagem,
}: EstadoListaProps) {
  const texto = estado === "vazio" ? mensagem ?? "Nada por aqui" : mensagem;

  return (
    <View style={estilos.container}>
      {estado === "carregando" && (
        <ActivityIndicator size="large" color={cores.primaria} />
      )}
      <Text
        style={[
          estilos.mensagem,
          estado === "carregando" && estilos.mensagemCarregando,
        ]}
      >
        {texto}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: espaco.lg,
  },
  mensagem: {
    color: cores.textoSecundario,
    textAlign: "center",
  },
  mensagemCarregando: {
    marginTop: espaco.md,
  },
});
