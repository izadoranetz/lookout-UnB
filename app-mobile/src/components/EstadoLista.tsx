import { Text } from './Tipografia';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { cores, espaco } from "../theme/tokens";

type EstadoListaProps =
  | { estado: "carregando"; mensagem: string }
  | { estado: "vazio"; mensagem?: string }
  | {
      estado: "erro";
      mensagem: string;
      aoTentarNovamente: () => void;
    };

export default function EstadoLista(props: EstadoListaProps) {
  const texto =
    props.estado === "vazio"
      ? props.mensagem ?? "Nada por aqui"
      : props.mensagem;

  return (
    <View style={estilos.container}>
      {props.estado === "carregando" && (
        <ActivityIndicator size="large" color={cores.primaria} />
      )}
      <Text
        style={[
          estilos.mensagem,
          props.estado === "carregando" && estilos.mensagemCarregando,
          props.estado === "erro" && estilos.mensagemErro,
        ]}
      >
        {texto}
      </Text>
      {props.estado === "erro" && (
        <Pressable
          accessibilityRole="button"
          onPress={props.aoTentarNovamente}
          style={estilos.botaoTentarNovamente}
        >
          <Text style={estilos.textoBotao}>Tentar novamente</Text>
        </Pressable>
      )}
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
  mensagemErro: {
    color: cores.perigo,
  },
  botaoTentarNovamente: {
    minHeight: 44,
    justifyContent: "center",
    marginTop: espaco.md,
  },
  textoBotao: {
    color: cores.primaria,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});
