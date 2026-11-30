import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import type {
  EstatisticaRegiao,
  PeriodoEstatisticas,
} from "../../api/estatisticas";
import ControleSegmentado from "../../components/ControleSegmentado";
import EstadoLista from "../../components/EstadoLista";
import GraficoLinha from "../../components/estatisticas/GraficoLinha";
import SeletorRegiao from "../../components/estatisticas/SeletorRegiao";
import TabelaEvolucao from "../../components/estatisticas/TabelaEvolucao";
import useEstatisticas from "../../hooks/useEstatisticas";
import { cores, espaco } from "../../theme/tokens";

const ROTA_LOGIN = "/entrar" as Href;
const PERIODOS = ["Semana", "Mês", "Ano"] as const;
type RotuloPeriodo = (typeof PERIODOS)[number];

const PERIODOS_API: Record<RotuloPeriodo, PeriodoEstatisticas> = {
  Semana: "semana",
  Mês: "mes",
  Ano: "ano",
};

const TITULOS_EVOLUCAO: Record<PeriodoEstatisticas, string> = {
  semana: "Ocorrências por dia",
  mes: "Ocorrências por dia",
  ano: "Ocorrências por mês",
};

function ehRotuloPeriodo(valor: string): valor is RotuloPeriodo {
  return PERIODOS.some((periodo) => periodo === valor);
}

export default function Evolucao() {
  const router = useRouter();
  const previaAtiva =
    __DEV__ && process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS === "true";
  const [periodoSelecionado, setPeriodoSelecionado] =
    useState<RotuloPeriodo>("Mês");
  const [regioes, setRegioes] = useState<EstatisticaRegiao[]>([]);
  const [regiaoIdSelecionada, setRegiaoIdSelecionada] = useState<
    string | undefined
  >();
  const [exibirTabela, setExibirTabela] = useState(false);
  const periodo = PERIODOS_API[periodoSelecionado];
  const { estado, tentarNovamente } = useEstatisticas({
    periodo,
    previaAtiva,
    regiaoId: regiaoIdSelecionada,
  });
  const regiaoIdAtual =
    regiaoIdSelecionada ??
    (estado.tipo === "ok" ? estado.dados.regiao.id : undefined);
  const regiaoAtual = regioes.find(
    (regiao) => regiao.regiaoId === regiaoIdAtual,
  );

  useEffect(() => {
    if (estado.tipo === "nao-autenticado") {
      router.replace(ROTA_LOGIN);
    }
    if (estado.tipo === "ok") {
      setRegioes(estado.dados.porRegiao);
    }
  }, [estado, router]);

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <View style={estilos.cabecalho}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => router.back()}
            style={estilos.botaoVoltar}
          >
            <Text style={estilos.textoVoltar}>‹ Voltar</Text>
          </Pressable>
          <Text style={estilos.titulo}>Estatísticas</Text>
        </View>
        <View style={estilos.seletorPeriodo}>
          <ControleSegmentado
            opcoes={PERIODOS}
            valorAtivo={periodoSelecionado}
            onChange={(valor) => {
              if (ehRotuloPeriodo(valor)) {
                setPeriodoSelecionado(valor);
              }
            }}
          />
        </View>
        {regioes.length > 0 && regiaoIdAtual !== undefined && (
          <View style={estilos.seletorRegiao}>
            <SeletorRegiao
              regioes={regioes}
              regiaoIdSelecionada={regiaoIdAtual}
              aoSelecionar={setRegiaoIdSelecionada}
            />
          </View>
        )}
        {estado.tipo === "carregando" && (
          <EstadoLista
            estado="carregando"
            mensagem="Carregando estatísticas..."
          />
        )}
        {estado.tipo === "erro" && (
          <EstadoLista
            estado="erro"
            mensagem={estado.mensagem}
            aoTentarNovamente={tentarNovamente}
          />
        )}
        {estado.tipo === "vazio" && (
          <EstadoLista estado="vazio" mensagem={estado.mensagem} />
        )}
        {estado.tipo === "ok" && (
          <View style={estilos.resultados}>
            <Text style={estilos.tituloGrafico}>
              {TITULOS_EVOLUCAO[periodo]}
            </Text>
            <Text style={estilos.subtitulo}>
              {regiaoAtual?.nome ?? estado.dados.regiao.nome}
            </Text>
            {exibirTabela ? (
              <TabelaEvolucao
                pontos={estado.dados.evolucao}
                periodo={periodo}
              />
            ) : (
              <GraficoLinha
                pontos={estado.dados.evolucao}
                periodo={periodo}
              />
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => setExibirTabela((valorAtual) => !valorAtual)}
              style={estilos.botaoVisualizacao}
            >
              <Text style={estilos.textoVisualizacao}>
                {exibirTabela ? "Ver como gráfico" : "Ver como tabela"}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    flexGrow: 1,
  },
  cabecalho: {
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.md,
    paddingBottom: espaco.md,
  },
  botaoVoltar: {
    minHeight: 44,
    alignSelf: "flex-start",
    justifyContent: "center",
    marginBottom: espaco.sm,
  },
  textoVoltar: {
    color: cores.primaria,
    fontSize: 14,
    fontWeight: "600",
  },
  titulo: {
    color: cores.texto,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
  },
  seletorPeriodo: {
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.md,
  },
  seletorRegiao: {
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.md,
  },
  resultados: {
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.xl,
    paddingBottom: espaco.xl,
  },
  tituloGrafico: {
    color: cores.texto,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
  },
  subtitulo: {
    color: cores.textoSecundario,
    fontSize: 14,
    lineHeight: 20,
    marginTop: espaco.xs,
    marginBottom: espaco.lg,
  },
  botaoVisualizacao: {
    minHeight: 44,
    alignSelf: "flex-start",
    justifyContent: "center",
    marginTop: espaco.md,
  },
  textoVisualizacao: {
    color: cores.primaria,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
