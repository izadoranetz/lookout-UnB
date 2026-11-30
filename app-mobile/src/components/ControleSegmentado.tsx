import { Pressable, StyleSheet, Text, View } from "react-native";
import { cores, espaco, raio } from "../theme/tokens";

type ControleSegmentadoProps = {
  opcoes: readonly string[];
  valorAtivo: string;
  onChange: (valor: string) => void;
};

export default function ControleSegmentado({
  opcoes,
  valorAtivo,
  onChange,
}: ControleSegmentadoProps) {
  return (
    <View style={estilos.container}>
      {opcoes.map((opcao) => {
        const ativa = opcao === valorAtivo;

        return (
          <Pressable
            key={opcao}
            accessibilityRole="radio"
            accessibilityState={{ selected: ativa }}
            onPress={() => onChange(opcao)}
            style={[estilos.opcao, ativa && estilos.opcaoAtiva]}
          >
            <Text style={[estilos.texto, ativa && estilos.textoAtivo]}>
              {opcao}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: cores.fundo,
    borderRadius: raio.pilula,
  },
  opcao: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: raio.pilula,
  },
  opcaoAtiva: {
    backgroundColor: cores.superficie,
  },
  texto: {
    color: cores.textoSecundario,
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    paddingHorizontal: espaco.sm,
  },
  textoAtivo: {
    color: cores.primaria,
  },
});
