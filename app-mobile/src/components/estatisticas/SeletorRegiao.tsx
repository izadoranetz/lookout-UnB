import { Text } from '../Tipografia';
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { EstatisticaRegiao } from "../../api/estatisticas";
import { cores, espaco, raio } from "../../theme/tokens";

type SeletorRegiaoProps = {
  regioes: EstatisticaRegiao[];
  regiaoIdSelecionada: string;
  aoSelecionar: (regiaoId: string) => void;
};

export default function SeletorRegiao({
  regioes,
  regiaoIdSelecionada,
  aoSelecionar,
}: SeletorRegiaoProps) {
  const [modalAberto, setModalAberto] = useState(false);
  const regiaoSelecionada = regioes.find(
    (regiao) => regiao.regiaoId === regiaoIdSelecionada,
  );

  function selecionarRegiao(regiaoId: string) {
    aoSelecionar(regiaoId);
    setModalAberto(false);
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Região: ${regiaoSelecionada?.nome ?? ""}`}
        onPress={() => setModalAberto(true)}
        style={estilos.botao}
      >
        <Text style={estilos.rotulo}>Região</Text>
        <Text style={estilos.nome}>
          {regiaoSelecionada?.nome ?? "Selecionar região"}
        </Text>
      </Pressable>
      <Modal
        visible={modalAberto}
        animationType="slide"
        onRequestClose={() => setModalAberto(false)}
      >
        <SafeAreaView style={estilos.modal}>
          <View style={estilos.cabecalhoModal}>
            <Text style={estilos.tituloModal}>Selecionar região</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setModalAberto(false)}
              style={estilos.botaoFechar}
            >
              <Text style={estilos.textoAcao}>Fechar</Text>
            </Pressable>
          </View>
          <ScrollView>
            {regioes.map((regiao) => {
              const selecionada = regiao.regiaoId === regiaoIdSelecionada;

              return (
                <Pressable
                  key={regiao.regiaoId}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: selecionada }}
                  onPress={() => selecionarRegiao(regiao.regiaoId)}
                  style={[
                    estilos.opcao,
                    selecionada && estilos.opcaoSelecionada,
                  ]}
                >
                  <Text
                    style={[
                      estilos.nomeOpcao,
                      selecionada && estilos.nomeOpcaoSelecionada,
                    ]}
                  >
                    {regiao.nome}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </>
  );
}

const estilos = StyleSheet.create({
  botao: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: espaco.md,
    paddingVertical: espaco.sm,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.campo,
    backgroundColor: cores.superficie,
  },
  rotulo: {
    color: cores.textoSecundario,
    fontSize: 12,
    lineHeight: 16,
  },
  nome: {
    color: cores.texto,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
  },
  modal: {
    flex: 1,
    backgroundColor: cores.fundo,
    paddingHorizontal: espaco.lg,
    paddingTop: espaco.lg,
  },
  cabecalhoModal: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: espaco.md,
  },
  tituloModal: {
    color: cores.texto,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
  },
  botaoFechar: {
    minHeight: 44,
    justifyContent: "center",
  },
  textoAcao: {
    color: cores.primaria,
    fontSize: 14,
    fontWeight: "600",
  },
  opcao: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: espaco.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: cores.borda,
  },
  opcaoSelecionada: {
    backgroundColor: cores.tinta,
    borderRadius: raio.selo,
  },
  nomeOpcao: {
    color: cores.texto,
    fontSize: 16,
    lineHeight: 24,
  },
  nomeOpcaoSelecionada: {
    color: cores.primaria,
    fontWeight: "600",
  },
});
