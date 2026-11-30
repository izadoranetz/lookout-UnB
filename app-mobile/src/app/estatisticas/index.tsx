import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import {
  consultarEstatisticas,
  ErroTecnicoError,
  NaoAutenticadoError,
} from "../../api/estatisticas";
import EstadoLista from "../../components/EstadoLista";
import { cores } from "../../theme/tokens";

const ROTA_LOGIN = "/entrar" as Href;

export default function PorRegiao() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(true);
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let montado = true;

    setCarregando(true);
    setMensagemErro(null);

    consultarEstatisticas({ periodo: "mes" })
      .then(() => {
        if (montado) {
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
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
});
