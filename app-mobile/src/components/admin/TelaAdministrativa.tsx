
import React, {
  useState,
  useRef,
} from "react";

import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import PainelAdministrativo from "./PainelAdministrativo";

import type {
  StatusOcorrencia,
} from "./PainelAdministrativo";

import {
  usePainelAdmin,
} from "../../hooks/admin/usePainelAdmin";

export interface TelaAdministrativaProps {
  token: string;
}

interface AlteracaoPendente {
  id: string;
  descricao: string;
  statusAtual: StatusOcorrencia;
  novoStatus: StatusOcorrencia;
}

const CORES = {
  primaria: "#003070",
  verde: "#007008",
  fundo: "#F4F6F8",
  superficie: "#FFFFFF",
  texto: "#11181C",
  textoSecundario: "#5B6770",
  borda: "#D9DEE3",
  perigo: "#C62828",
  fundoErro: "#FDECEC",
};

const ROTULOS: Record<StatusOcorrencia, string> = {
  aberta: "Aberta",
  em_andamento: "Em andamento",
  resolvido: "Resolvida",
};

const STATUS_VISUAL = {
  aberta: {
    texto: "#B54708",
    fundo: "#FEF0C7",
  },

  em_andamento: {
    texto: "#003070",
    fundo: "#DCE6F5",
  },

  resolvido: {
    texto: "#007008",
    fundo: "#DDF1DE",
  },
};

export default function TelaAdministrativa({
  token,
}: TelaAdministrativaProps) {
  return (
    <ConteudoAdministrativo
      key={token}
      token={token}
    />
  );
}

function ConteudoAdministrativo({
  token,
}: TelaAdministrativaProps) {
  const estado = usePainelAdmin(token);

  const [
    alteracaoPendente,
    setAlteracaoPendente,
  ] = useState<AlteracaoPendente | null>(null);

  const confirmando = useRef(false);

  function solicitarAlteracao(
    id: string,
    novoStatus: StatusOcorrencia
  ) {
    if (
      estado.alterandoId !== null ||
      confirmando.current
    ) {
      return;
    }

    const ocorrencia =
      estado.ocorrencias.find(
        item => item.id === id
      );

    if (!ocorrencia) {
      return;
    }

    setAlteracaoPendente({
      id,
      descricao: ocorrencia.descricao,
      statusAtual: ocorrencia.status,
      novoStatus,
    });
  }

  function cancelarAlteracao() {
    setAlteracaoPendente(null);
  }

  async function confirmarAlteracao() {
    if (
      !alteracaoPendente ||
      estado.alterandoId !== null ||
      confirmando.current
    ) {
      return;
    }

    const { id, novoStatus } =
      alteracaoPendente;

    confirmando.current = true;

    setAlteracaoPendente(null);

    try {
      await estado.onAlterarStatus(
        id,
        novoStatus
      );
    } finally {
      confirmando.current = false;
    }
  }

  return (
    <View style={styles.container}>
      {estado.erroAlteracao && (
        <View
          style={styles.avisoErro}
          accessibilityRole="alert"
        >
          <Text style={styles.textoErro}>
            {estado.erroAlteracao}
          </Text>
        </View>
      )}

      {estado.alterandoId !== null && (
        <View style={styles.avisoCarregamento}>
          <ActivityIndicator
            size="small"
            color={CORES.primaria}
          />

          <Text style={styles.textoCarregamento}>
            Atualizando ocorrência...
          </Text>
        </View>
      )}

      <PainelAdministrativo
        ocorrencias={estado.ocorrencias}
        contagem={estado.contagem}
        filtro={estado.filtro}
        carregando={estado.carregando}
        erro={estado.erro}
        onFiltrar={estado.onFiltrar}
        onRecarregar={estado.onRecarregar}
        onAlterarStatus={solicitarAlteracao}
      />

      <Modal
        visible={alteracaoPendente !== null}
        transparent
        animationType="fade"
        onRequestClose={cancelarAlteracao}
      >
        {alteracaoPendente && (
          <View style={styles.sobreposicao}>
            <View
              style={styles.dialogo}
              accessibilityViewIsModal
            >
              <Text
                style={styles.titulo}
                accessibilityRole="header"
              >
                Confirmar alteração de status
              </Text>

              <Text style={styles.mensagem}>
                Deseja realmente alterar o status
                desta ocorrência?
              </Text>

              <View style={styles.resumo}>
                <Text style={styles.descricao}>
                  {alteracaoPendente.descricao}
                </Text>

                <View style={styles.transicao}>
                  <View
                    style={[
                      styles.selo,
                      {
                        backgroundColor:
                          STATUS_VISUAL[
                            alteracaoPendente.statusAtual
                          ].fundo,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.textoSelo,
                        {
                          color:
                            STATUS_VISUAL[
                              alteracaoPendente.statusAtual
                            ].texto,
                        },
                      ]}
                    >
                      {
                        ROTULOS[
                          alteracaoPendente.statusAtual
                        ]
                      }
                    </Text>
                  </View>

                  <Text style={styles.seta}>
                    →
                  </Text>

                  <View
                    style={[
                      styles.selo,
                      {
                        backgroundColor:
                          STATUS_VISUAL[
                            alteracaoPendente.novoStatus
                          ].fundo,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.textoSelo,
                        {
                          color:
                            STATUS_VISUAL[
                              alteracaoPendente.novoStatus
                            ].texto,
                        },
                      ]}
                    >
                      {
                        ROTULOS[
                          alteracaoPendente.novoStatus
                        ]
                      }
                    </Text>
                  </View>
                </View>
              </View>

              <Text style={styles.observacao}>
                Essa alteração não poderá ser revertida.
              </Text>

              <View style={styles.botoes}>
                <Pressable
                  testID="cancelar-alteracao"
                  accessibilityRole="button"
                  onPress={cancelarAlteracao}
                  style={[
                    styles.botao,
                    styles.botaoCancelar,
                  ]}
                >
                  <Text style={styles.textoCancelar}>
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  testID="confirmar-alteracao"
                  accessibilityRole="button"
                  onPress={() => {
                    void confirmarAlteracao();
                  }}
                  style={[
                    styles.botao,
                    styles.botaoConfirmar,
                  ]}
                >
                  <Text style={styles.textoConfirmar}>
                    Confirmar
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  avisoErro: {
    backgroundColor: CORES.fundoErro,
    borderWidth: 1,
    borderColor: CORES.perigo,
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 16,
  },

  textoErro: {
    color: CORES.perigo,
    fontSize: 14,
    lineHeight: 20,
  },

  avisoCarregamento: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
  },

  textoCarregamento: {
    color: CORES.primaria,
    fontSize: 14,
    lineHeight: 20,
  },

  sobreposicao: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },

  dialogo: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: CORES.superficie,
    borderRadius: 20,
    padding: 24,
    gap: 16,
  },

  titulo: {
    color: CORES.texto,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
  },

  mensagem: {
    color: CORES.textoSecundario,
    fontSize: 16,
    lineHeight: 24,
  },

  resumo: {
    backgroundColor: CORES.fundo,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },

  descricao: {
    color: CORES.texto,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
  },

  transicao: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
  },

  selo: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  textoSelo: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },

  seta: {
    fontSize: 20,
    color: CORES.textoSecundario,
  },

  observacao: {
    fontSize: 14,
    lineHeight: 20,
    color: CORES.textoSecundario,
  },

  botoes: {
    flexDirection: "row",
    gap: 12,
  },

  botao: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },

  botaoCancelar: {
    borderWidth: 1,
    borderColor: CORES.primaria,
    backgroundColor: CORES.superficie,
  },

  botaoConfirmar: {
    backgroundColor: CORES.primaria,
  },

  textoCancelar: {
    color: CORES.primaria,
    fontSize: 14,
    fontWeight: "600",
  },

  textoConfirmar: {
    color: CORES.superficie,
    fontSize: 14,
    fontWeight: "600",
  },
});
