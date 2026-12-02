import { Text } from '../Tipografia';
import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import * as ExpoRouter from "expo-router";
import type { Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import type {
  EstatisticaRegiao,
  PeriodoEstatisticas,
} from "../../api/estatisticas";
import ControleSegmentado from "../ControleSegmentado";
import EstadoLista from "../EstadoLista";
import AbasEstatisticas, {
  type AbaEstatisticas,
} from "./AbasEstatisticas";
import GraficoBarras from "./GraficoBarras";
import GraficoLinha from "./GraficoLinha";
import SeletorRegiao from "./SeletorRegiao";
import TabelaEvolucao from "./TabelaEvolucao";
import TabelaRegioes from "./TabelaRegioes";
import {
  ehRotuloPeriodo,
  obterPeriodoEstatisticas,
  obterRotuloPeriodo,
  PERIODOS_API,
  ROTULOS_PERIODO,
  type RotuloPeriodo,
} from "./periodoEstatisticas";
import useEstatisticas from "../../hooks/useEstatisticas";
import { cores, espaco, raio, layout } from "../../theme/tokens";

const ROTA_LOGIN = "/entrar" as Href;

const ROTULOS_PERIODOS: Record<PeriodoEstatisticas, string> = {
  semana: "Últimos 7 dias",
  mes: "Últimos 30 dias",
  ano: "Últimos 12 meses",
};

const TITULOS_EVOLUCAO: Record<PeriodoEstatisticas, string> = {
  semana: "Ocorrências por dia",
  mes: "Ocorrências por dia",
  ano: "Ocorrências por mês",
};

export default function TelaEstatisticas() {
  const router = ExpoRouter.useRouter();
  const parametrosRota =
    ExpoRouter.useLocalSearchParams?.<{
      periodo?: string;
      regiaoId?: string;
    }>() ?? {};
  const previaAtiva =
    __DEV__ && process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS === "true";
  const [abaAtiva, setAbaAtiva] =
    useState<AbaEstatisticas>("por-regiao");
  const [periodoSelecionado, setPeriodoSelecionado] =
    useState<RotuloPeriodo>(() => obterRotuloPeriodo(parametrosRota.periodo));
  const [regioes, setRegioes] = useState<EstatisticaRegiao[]>([]);
  const [regiaoIdSelecionada, setRegiaoIdSelecionada] = useState<
    string | undefined
  >(parametrosRota.regiaoId);
  const [exibirTabelaRegioes, setExibirTabelaRegioes] = useState(false);
  const [exibirTabelaEvolucao, setExibirTabelaEvolucao] = useState(false);
  const periodo =
    parametrosRota.periodo === undefined
      ? PERIODOS_API[periodoSelecionado]
      : obterPeriodoEstatisticas(parametrosRota.periodo);
  const periodoAtivo =
    parametrosRota.periodo === undefined
      ? periodoSelecionado
      : obterRotuloPeriodo(parametrosRota.periodo);
  const regiaoId = parametrosRota.regiaoId;
  const { estado, tentarNovamente } = useEstatisticas({
    periodo,
    previaAtiva,
    regiaoId: regiaoId ?? regiaoIdSelecionada,
  });
  const dados = estado.tipo === "ok" ? estado.dados : null;
  const regiaoIdAtual =
    regiaoId ??
    regiaoIdSelecionada ??
    (dados === null ? undefined : dados.regiao.id);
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
            <Text style={estilos.textoVoltar}>‹</Text>
          </Pressable>
          <Text style={estilos.titulo}>Estatísticas</Text>
        </View>
        <AbasEstatisticas
          abaAtiva={abaAtiva}
          aoSelecionar={setAbaAtiva}
        />
        <View style={estilos.seletorPeriodo}>
          <ControleSegmentado
            opcoes={ROTULOS_PERIODO}
            valorAtivo={periodoAtivo}
            onChange={(valor) => {
              if (ehRotuloPeriodo(valor)) {
                setPeriodoSelecionado(valor);
                router.setParams?.({ periodo: PERIODOS_API[valor] });
              }
            }}
          />
        </View>
        {abaAtiva === "por-regiao" && previaAtiva && (
          <Text style={estilos.avisoPreview}>
            Prévia local — dados de demonstração
          </Text>
        )}
        {abaAtiva === "evolucao" &&
          regioes.length > 0 &&
          regiaoIdAtual !== undefined && (
            <View style={estilos.seletorRegiao}>
              <SeletorRegiao
                regioes={regioes}
                regiaoIdSelecionada={regiaoIdAtual}
                aoSelecionar={(regiaoSelecionada) => {
                  setRegiaoIdSelecionada(regiaoSelecionada);
                  router.setParams?.({ regiaoId: regiaoSelecionada });
                }}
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
        {dados !== null && abaAtiva === "por-regiao" && (
          <View style={estilos.resultados}>
            <Text style={estilos.tituloGrafico}>Ocorrências por região</Text>
            <Text style={estilos.subtitulo}>
              {ROTULOS_PERIODOS[dados.periodo]} ·{" "}
              {dados.porRegiao.reduce(
                (total, regiao) => total + regiao.total,
                0,
              )}{" "}
              no total
            </Text>
            {exibirTabelaRegioes ? (
              <TabelaRegioes
                regioes={dados.porRegiao}
                regiaoIdSelecionada={dados.regiao.id}
              />
            ) : (
              <GraficoBarras
                regioes={dados.porRegiao}
                regiaoIdSelecionada={dados.regiao.id}
              />
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setExibirTabelaRegioes((valorAtual) => !valorAtual)
              }
              style={estilos.botaoVisualizacao}
            >
              <Text style={estilos.textoVisualizacao}>
                {exibirTabelaRegioes ? "Ver como gráfico" : "Ver como tabela"}
              </Text>
            </Pressable>
          </View>
        )}
        {dados !== null && abaAtiva === "evolucao" && (
          <View style={estilos.resultados}>
            <Text style={estilos.tituloGrafico}>
              {TITULOS_EVOLUCAO[periodo]}
            </Text>
            <Text style={estilos.subtitulo}>
              {regiaoAtual?.nome ?? dados.regiao.nome}
            </Text>
            {exibirTabelaEvolucao ? (
              <TabelaEvolucao pontos={dados.evolucao} periodo={periodo} />
            ) : (
              <GraficoLinha pontos={dados.evolucao} periodo={periodo} />
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                setExibirTabelaEvolucao((valorAtual) => !valorAtual)
              }
              style={estilos.botaoVisualizacao}
            >
              <Text style={estilos.textoVisualizacao}>
                {exibirTabelaEvolucao
                  ? "Ver como gráfico"
                  : "Ver como tabela"}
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
    flexGrow: 1, width:"100%",maxWidth:layout.leitura,alignSelf:"center",paddingBottom:espaco.xxl,
  },
  cabecalho: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.lg,
    paddingBottom: espaco.md
  },
  botaoVoltar: {
    width: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginRight: espaco.sm,
  },
  textoVoltar: {
    color: cores.texto,
    fontSize: 32,
    lineHeight: 36,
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
  avisoPreview: {
    marginHorizontal: espaco.lg,
    marginTop: espaco.md,
    padding: espaco.sm,
    color: cores.textoSecundario,
    backgroundColor: cores.tinta,
    borderRadius: raio.campo,
    fontSize: 14,
    lineHeight: 20,
  },
  seletorRegiao: {
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.md,
  },
  resultados: {
    paddingHorizontal: espaco.lg,
    padding:espaco.xl,margin:espaco.lg,backgroundColor:cores.superficie,borderRadius:raio.campo,borderWidth:1,borderColor:cores.borda,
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
