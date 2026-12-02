import { Text } from '../Tipografia';
import { StyleSheet, View } from "react-native";
import type { EstatisticaRegiao } from "../../api/estatisticas";
import { cores, espaco, raio } from "../../theme/tokens";

type TabelaRegioesProps = {
  regioes: EstatisticaRegiao[];
  regiaoIdSelecionada: string;
};

export default function TabelaRegioes({
  regioes,
  regiaoIdSelecionada,
}: TabelaRegioesProps) {
  return (
    <View>
      <View style={[estilos.linha, estilos.cabecalho]}>
        <Text style={estilos.rotuloCabecalho}>Região</Text>
        <Text style={estilos.rotuloCabecalho}>Ocorrências</Text>
      </View>
      {regioes.map((regiao) => {
        const selecionada = regiao.regiaoId === regiaoIdSelecionada;

        return (
          <View
            key={regiao.regiaoId}
            style={[estilos.linha, selecionada && estilos.linhaSelecionada]}
          >
            <Text
              style={[
                estilos.nome,
                selecionada && estilos.nomeSelecionado,
              ]}
            >
              {regiao.nome}
            </Text>
            <Text
              style={[
                estilos.total,
                selecionada && estilos.totalSelecionado,
              ]}
            >
              {regiao.total}
            </Text>
          </View>
        );
      })}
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
  linhaSelecionada: {
    backgroundColor: cores.tinta,
    borderRadius: raio.selo,
  },
  nome: {
    flex: 1,
    color: cores.texto,
    fontSize: 16,
    lineHeight: 24,
  },
  nomeSelecionado: {
    color: cores.primaria,
    fontWeight: "600",
  },
  total: {
    color: cores.texto,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
    marginLeft: espaco.md,
  },
  totalSelecionado: {
    color: cores.primaria,
  },
});
