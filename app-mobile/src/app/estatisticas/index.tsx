import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter, type Href } from "expo-router";
import {
  consultarEstatisticas,
  NaoAutenticadoError,
} from "../../api/estatisticas";
import EstadoLista from "../../components/EstadoLista";
import { cores } from "../../theme/tokens";

const ROTA_LOGIN = "/entrar" as Href;

export default function PorRegiao() {
  const router = useRouter();
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let montado = true;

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

          console.error(erro);
          setCarregando(false);
        }
      });

    return () => {
      montado = false;
    };
  }, [router]);

  return (
    <View style={estilos.container}>
      {carregando && (
        <EstadoLista
          estado="carregando"
          mensagem="Carregando estatísticas..."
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
