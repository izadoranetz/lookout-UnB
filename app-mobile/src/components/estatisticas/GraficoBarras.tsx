import { Text } from '../Tipografia';
import { StyleSheet, View } from "react-native";
import type { EstatisticaRegiao } from "../../api/estatisticas";
import { cores, espaco, raio } from "../../theme/tokens";

type GraficoBarrasProps = {
  regioes: EstatisticaRegiao[];
  regiaoIdSelecionada: string;
};

export default function GraficoBarras({
  regioes,
  regiaoIdSelecionada,
}: GraficoBarrasProps) {
  const maiorTotal = Math.max(...regioes.map((regiao) => regiao.total), 0);
  const descricaoGrafico = regioes
    .map((regiao) => {
      const selecionada = regiao.regiaoId === regiaoIdSelecionada;
      const destaque = selecionada ? ", região selecionada" : "";
      return `${regiao.nome}${destaque}: ${regiao.total}`;
    })
    .join(". ");

  return (
    <View
      accessible
      testID="grafico-barras"
      accessibilityLabel={`Gráfico de barras. ${descricaoGrafico}.`}
      style={estilos.container}
    >
      {regioes.map((regiao) => {
        const selecionada = regiao.regiaoId === regiaoIdSelecionada;
        const largura =
          maiorTotal === 0 ? 0 : (regiao.total / maiorTotal) * 100;

        return (
          <View key={regiao.regiaoId} style={estilos.regiao}>
            <View style={estilos.rotulos}>
              <Text style={estilos.nome}>{regiao.nome}</Text>
              <Text style={estilos.total}>{regiao.total}</Text>
            </View>
            <View style={estilos.trilho}>
              <View
                testID={`barra-${regiao.regiaoId}`}
                style={[
                  estilos.barra,
                  {
                    width: `${largura}%`,
                    backgroundColor: selecionada
                      ? cores.primaria
                      : cores.desligado,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    gap: espaco.md,
  },
  regiao: {
    gap: espaco.xs,
  },
  rotulos: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  nome: {
    flex: 1,
    color: cores.texto,
    fontSize: 16,
    lineHeight: 24,
  },
  total: {
    color: cores.texto,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
    marginLeft: espaco.md,
  },
  trilho: {
    height: espaco.sm,
    overflow: "hidden",
    backgroundColor: cores.tinta,
    borderRadius: raio.pilula,
  },
  barra: {
    height: "100%",
    borderRadius: raio.pilula,
  },
});
