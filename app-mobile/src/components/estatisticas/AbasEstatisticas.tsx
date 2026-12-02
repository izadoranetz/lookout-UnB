import { Text } from '../Tipografia';
import { Pressable, StyleSheet, View } from "react-native";
import { cores, espaco } from "../../theme/tokens";

export type AbaEstatisticas = "por-regiao" | "evolucao";

type AbasEstatisticasProps = {
  abaAtiva: AbaEstatisticas;
  aoSelecionar: (aba: AbaEstatisticas) => void;
};

const ABAS: { id: AbaEstatisticas; rotulo: string }[] = [
  { id: "por-regiao", rotulo: "Por região" },
  { id: "evolucao", rotulo: "Evolução" },
];

export default function AbasEstatisticas({
  abaAtiva,
  aoSelecionar,
}: AbasEstatisticasProps) {
  return (
    <View accessibilityRole="tablist" style={estilos.container}>
      {ABAS.map((aba) => {
        const ativa = aba.id === abaAtiva;

        return (
          <Pressable
            key={aba.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
            onPress={() => {
              if (!ativa) {
                aoSelecionar(aba.id);
              }
            }}
            style={[estilos.aba, ativa && estilos.abaAtiva]}
          >
            <Text style={[estilos.rotulo, ativa && estilos.rotuloAtivo]}>
              {aba.rotulo}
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
    paddingHorizontal: espaco.lg,
    marginTop: espaco.md,
  },
  aba: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: espaco.sm,
    borderBottomWidth: 2,
    borderBottomColor: cores.borda,
  },
  abaAtiva: {
    borderBottomColor: cores.primaria,
  },
  rotulo: {
    color: cores.textoSecundario,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  rotuloAtivo: {
    color: cores.primaria,
  },
});
