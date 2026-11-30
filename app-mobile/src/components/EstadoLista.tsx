import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { cores, espaco } from "../theme/tokens";

type EstadoListaProps = {
  estado: "carregando";
  mensagem: string;
};

export default function EstadoLista({ mensagem }: EstadoListaProps) {
  return (
    <View style={estilos.container}>
      <ActivityIndicator size="large" color={cores.primaria} />
      <Text style={estilos.mensagem}>{mensagem}</Text>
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
    marginTop: espaco.md,
    color: cores.textoSecundario,
    textAlign: "center",
  },
});
