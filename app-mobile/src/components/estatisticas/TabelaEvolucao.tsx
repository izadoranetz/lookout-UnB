import { Text } from '../Tipografia';
import { StyleSheet, View } from "react-native";
import type {
  PeriodoEstatisticas,
  PontoEvolucao,
} from "../../api/estatisticas";
import { cores, espaco } from "../../theme/tokens";
import { formatarDataEvolucao } from "./formatarDataEvolucao";

type TabelaEvolucaoProps = {
  pontos: PontoEvolucao[];
  periodo: PeriodoEstatisticas;
};

export default function TabelaEvolucao({
  pontos,
  periodo,
}: TabelaEvolucaoProps) {
  return (
    <View>
      <View style={[estilos.linha, estilos.cabecalho]}>
        <Text style={estilos.rotuloCabecalho}>Data</Text>
        <Text style={estilos.rotuloCabecalho}>Ocorrências</Text>
      </View>
      {pontos.map((ponto) => (
        <View key={ponto.data} style={estilos.linha}>
          <Text style={estilos.data}>
            {formatarDataEvolucao(ponto.data, periodo)}
          </Text>
          <Text style={estilos.total}>{ponto.total}</Text>
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: espaco.sm,
    paddingVertical: espaco.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  cabecalho: {
    backgroundColor: cores.fundo,
  },
  rotuloCabecalho: {
    color: cores.textoSecundario,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
  },
  data: {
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
});
