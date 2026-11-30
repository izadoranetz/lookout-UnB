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
import {
  consultarEstatisticas,
  ErroTecnicoError,
  NaoAutenticadoError,
} from "../../api/estatisticas";
import type {
  PeriodoEstatisticas,
  RespostaEstatisticas,
} from "../../api/estatisticas";
import ControleSegmentado from "../../components/ControleSegmentado";
import EstadoLista from "../../components/EstadoLista";
import GraficoBarras from "../../components/estatisticas/GraficoBarras";
import TabelaRegioes from "../../components/estatisticas/TabelaRegioes";
import { cores, espaco, raio } from "../../theme/tokens";
import {
  estatisticasAno,
  estatisticasMes,
  estatisticasSemana,
} from "../../../test-support/estatisticas";

const ROTA_LOGIN = "/entrar" as Href;
const PERIODOS = ["Semana", "Mês", "Ano"] as const;
type RotuloPeriodo = (typeof PERIODOS)[number];

const ROTULOS_PERIODOS: Record<PeriodoEstatisticas, string> = {
  semana: "Últimos 7 dias",
  mes: "Últimos 30 dias",
  ano: "Últimos 12 meses",
};
const PERIODOS_API: Record<RotuloPeriodo, PeriodoEstatisticas> = {
  Semana: "semana",
  Mês: "mes",
  Ano: "ano",
};

type DadosEstatisticas = Extract<RespostaEstatisticas, { vazio: false }>;

const DADOS_PREVIEW: Record<PeriodoEstatisticas, DadosEstatisticas> = {
  semana: estatisticasSemana,
  mes: estatisticasMes,
  ano: estatisticasAno,
};

function ehRotuloPeriodo(valor: string): valor is RotuloPeriodo {
  return PERIODOS.some((periodo) => periodo === valor);
}

export default function PorRegiao() {
  const router = useRouter();
  const previaAtiva =
    __DEV__ && process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS === "true";
  const [carregando, setCarregando] = useState(true);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [mensagemVazia, setMensagemVazia] = useState<string | null>(null);
  const [dados, setDados] = useState<DadosEstatisticas | null>(null);
  const [periodoSelecionado, setPeriodoSelecionado] =
    useState<RotuloPeriodo>("Mês");
  const [tentativa, setTentativa] = useState(0);
  const [exibirTabela, setExibirTabela] = useState(false);
  const periodo = PERIODOS_API[periodoSelecionado];

  useEffect(() => {
    let montado = true;

    setCarregando(true);
    setMensagemErro(null);
    setMensagemVazia(null);
    setDados(null);

    if (previaAtiva) {
      setDados(DADOS_PREVIEW[periodo]);
      setCarregando(false);
      return () => {
        montado = false;
      };
    }

    consultarEstatisticas({ periodo })
      .then((resposta) => {
        if (montado) {
          if (resposta.vazio) {
            setMensagemVazia(resposta.mensagem);
          } else {
            setDados(resposta);
          }
          setCarregando(false);
        }
      })
      .catch((erro: unknown) => {
        if (montado) {
          if (erro instanceof NaoAutenticadoError) {
            router.replace(ROTA_LOGIN);
            return;
          }

          if (erro instanceof ErroTecnicoError) {
            setMensagemErro(erro.message);
          } else {
            console.error(erro);
            setMensagemErro("Não foi possível carregar as estatísticas.");
          }
          setCarregando(false);
        }
      });

    return () => {
      montado = false;
    };
  }, [periodo, previaAtiva, router, tentativa]);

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
        <View style={estilos.seletor}>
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
        {previaAtiva && (
          <Text style={estilos.avisoPreview}>
            Prévia local — dados de demonstração
          </Text>
        )}
        {carregando && (
          <EstadoLista
            estado="carregando"
            mensagem="Carregando estatísticas..."
          />
        )}
        {mensagemErro !== null && (
          <EstadoLista
            estado="erro"
            mensagem={mensagemErro}
            aoTentarNovamente={() =>
              setTentativa((valorAtual) => valorAtual + 1)
            }
          />
        )}
        {mensagemVazia !== null && (
          <EstadoLista estado="vazio" mensagem={mensagemVazia} />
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
