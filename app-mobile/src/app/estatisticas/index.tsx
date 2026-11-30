import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { consultarEstatisticas } from "../../api/estatisticas";
import EstadoLista from "../../components/EstadoLista";
import { cores } from "../../theme/tokens";

export default function PorRegiao() {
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
          console.error(erro);
          setCarregando(false);
        }
      });

    return () => {
      montado = false;
    };
  }, []);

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
