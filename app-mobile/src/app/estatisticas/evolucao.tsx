import { useEffect } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter, type Href } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import type { PeriodoEstatisticas } from "../../api/estatisticas";
import EstadoLista from "../../components/EstadoLista";
import GraficoLinha from "../../components/estatisticas/GraficoLinha";
import useEstatisticas from "../../hooks/useEstatisticas";
import { cores, espaco } from "../../theme/tokens";

const ROTA_LOGIN = "/entrar" as Href;
const PERIODO: PeriodoEstatisticas = "mes";
const TITULOS_EVOLUCAO: Record<PeriodoEstatisticas, string> = {
  semana: "Ocorrências por dia",
  mes: "Ocorrências por dia",
  ano: "Ocorrências por mês",
};

export default function Evolucao() {
  const router = useRouter();
  const previaAtiva =
    __DEV__ && process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS === "true";
  const { estado, tentarNovamente } = useEstatisticas({
    periodo: PERIODO,
    previaAtiva,
  });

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
              {TITULOS_EVOLUCAO[PERIODO]}
            </Text>
            <Text style={estilos.subtitulo}>{estado.dados.regiao.nome}</Text>
            <GraficoLinha
              pontos={estado.dados.evolucao}
              periodo={PERIODO}
            />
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
});
