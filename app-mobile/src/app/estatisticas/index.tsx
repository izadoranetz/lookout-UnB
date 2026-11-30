import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import {
  consultarEstatisticas,
  ErroTecnicoError,
  NaoAutenticadoError,
} from "../../api/estatisticas";
import ControleSegmentado from "../../components/ControleSegmentado";
import EstadoLista from "../../components/EstadoLista";
import { cores, espaco } from "../../theme/tokens";

const ROTA_LOGIN = "/entrar" as Href;
const PERIODOS = ["Semana", "Mês", "Ano"] as const;

export default function PorRegiao() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(true);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [mensagemVazia, setMensagemVazia] = useState<string | null>(null);
  const [periodoSelecionado, setPeriodoSelecionado] = useState("Mês");
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let montado = true;

    setCarregando(true);
    setMensagemErro(null);
    setMensagemVazia(null);

    consultarEstatisticas({ periodo: "mes" })
      .then((resposta) => {
        if (montado) {
          if (resposta.vazio) {
            setMensagemVazia(resposta.mensagem);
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
  }, [router, tentativa]);

  return (
    <View style={estilos.container}>
      <View style={estilos.seletor}>
        <ControleSegmentado
          opcoes={PERIODOS}
          valorAtivo={periodoSelecionado}
          onChange={setPeriodoSelecionado}
        />
      </View>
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
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  seletor: {
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.md,
  },
});
