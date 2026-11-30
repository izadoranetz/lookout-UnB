import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as ExpoRouter from "expo-router";
import type { Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import type { PeriodoEstatisticas } from "../../api/estatisticas";
import ControleSegmentado from "../../components/ControleSegmentado";
import EstadoLista from "../../components/EstadoLista";
import AbasEstatisticas from "../../components/estatisticas/AbasEstatisticas";
import GraficoBarras from "../../components/estatisticas/GraficoBarras";
import TabelaRegioes from "../../components/estatisticas/TabelaRegioes";
import {
  ehRotuloPeriodo,
  obterPeriodoEstatisticas,
  obterRotuloPeriodo,
  PERIODOS_API,
  ROTULOS_PERIODO,
  type RotuloPeriodo,
} from "../../components/estatisticas/periodoEstatisticas";
import { cores, espaco, raio } from "../../theme/tokens";
import useEstatisticas from "../../hooks/useEstatisticas";

const ROTA_LOGIN = "/entrar" as Href;

const ROTULOS_PERIODOS: Record<PeriodoEstatisticas, string> = {
  semana: "Últimos 7 dias",
  mes: "Últimos 30 dias",
  ano: "Últimos 12 meses",
};

export default function PorRegiao() {
  const router = ExpoRouter.useRouter();
  const parametrosRota =
    ExpoRouter.useLocalSearchParams?.<{
      periodo?: string;
      regiaoId?: string;
    }>() ?? {};
  const previaAtiva =
    __DEV__ && process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS === "true";
  const [periodoSelecionado, setPeriodoSelecionado] =
    useState<RotuloPeriodo>(() => obterRotuloPeriodo(parametrosRota.periodo));
  const [exibirTabela, setExibirTabela] = useState(false);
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
    regiaoId,
  });
  const dados = estado.tipo === "ok" ? estado.dados : null;
  const regiaoIdAtual = regiaoId ?? dados?.regiao.id;

  useEffect(() => {
    if (estado.tipo === "nao-autenticado") {
      router.replace(ROTA_LOGIN);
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
        <AbasEstatisticas
          abaAtiva="por-regiao"
          aoSelecionar={(aba) => {
            if (aba === "evolucao") {
              router.navigate({
                pathname: "/estatisticas/evolucao",
                params: {
                  periodo,
                  ...(regiaoIdAtual === undefined
                    ? {}
                    : { regiaoId: regiaoIdAtual }),
                },
              });
            }
          }}
        />
        <View style={estilos.seletor}>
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
        {previaAtiva && (
          <Text style={estilos.avisoPreview}>
            Prévia local — dados de demonstração
          </Text>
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
        {dados !== null && (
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
            {exibirTabela ? (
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
  seletor: {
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
