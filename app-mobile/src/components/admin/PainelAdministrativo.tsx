
import React from 'react';

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export type StatusOcorrencia =
  | 'aberta'
  | 'em_andamento'
  | 'resolvido';

export type FiltroStatus =
  | 'todos'
  | StatusOcorrencia;

export interface OcorrenciaAdmin {
  id: string;
  tipo: string;
  descricao: string;
  status: StatusOcorrencia;
  statusAtualizadoEm?: string;
}

export interface ContagemStatus {
  aberta: number;
  em_andamento: number;
  resolvido: number;
}

export interface PainelAdministrativoProps {
  ocorrencias: OcorrenciaAdmin[];
  contagem: ContagemStatus;
  filtro: FiltroStatus;
  carregando?: boolean;
  erro?: string | null;
  onFiltrar: (filtro: FiltroStatus) => void;
  onAlterarStatus: (
    id: string,
    status: StatusOcorrencia
  ) => void;
  onRecarregar: () => void;
}

const CORES = {
  azul: '#003070',
  verde: '#007008',
  fundo: '#F4F6F8',
  branco: '#FFFFFF',
  texto: '#172033',
  secundario: '#64748B',
  borda: '#DDE3EA',
  erro: '#B42318',
};

const STATUS = [
  'aberta',
  'em_andamento',
  'resolvido',
] as const;

const ROTULOS: Record<StatusOcorrencia, string> = {
  aberta: 'Aberta',
  em_andamento: 'Em andamento',
  resolvido: 'Resolvida',
};

const CORES_STATUS: Record<StatusOcorrencia, string> = {
  aberta: '#B54708',
  em_andamento: CORES.azul,
  resolvido: CORES.verde,
};

const FUNDOS_STATUS: Record<StatusOcorrencia, string> = {
  aberta: '#FEF0C7',
  em_andamento: '#DCE6F5',
  resolvido: '#DDF1DE',
};

const FILTROS: {
  valor: FiltroStatus;
  rotulo: string;
}[] = [
  { valor: 'todos', rotulo: 'Todas' },
  { valor: 'aberta', rotulo: 'Abertas' },
  { valor: 'em_andamento', rotulo: 'Em andamento' },
  { valor: 'resolvido', rotulo: 'Resolvidas' },
];

function proximosStatus(
  status: StatusOcorrencia
): StatusOcorrencia[] {
  switch (status) {
    case 'aberta':
      return ['em_andamento', 'resolvido'];

    case 'em_andamento':
      return ['resolvido'];

    default:
      return [];
  }
}

export default function PainelAdministrativo({
  ocorrencias,
  contagem,
  filtro,
  carregando = false,
  erro = null,
  onFiltrar,
  onAlterarStatus,
  onRecarregar,
}: PainelAdministrativoProps) {
  const total =
    contagem.aberta +
    contagem.em_andamento +
    contagem.resolvido;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
    >
      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        <Text style={styles.marca}>
          Lookout UnB
        </Text>

        <Text style={styles.titulo}>
          Painel administrativo
        </Text>

        <Text style={styles.subtitulo}>
          Acompanhamento de ocorrências
        </Text>
      </View>

      {/* Estado de carregamento */}
      {carregando ? (
        <View style={styles.estado}>
          <ActivityIndicator
            testID="carregando-painel"
            size="large"
            color={CORES.azul}
          />

          <Text style={styles.textoSecundario}>
            Carregando ocorrências...
          </Text>
        </View>
      ) : erro ? (
        /* Estado de erro */
        <View style={styles.estado}>
          <Text style={styles.textoErro}>
            {erro}
          </Text>

          <Pressable
            accessibilityRole="button"
            style={styles.botaoPrimario}
            onPress={onRecarregar}
          >
            <Text style={styles.textoBotaoPrimario}>
              Tentar novamente
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* Contadores */}
          <View style={styles.contadores}>
            {STATUS.map(status => (
              <View
                key={status}
                style={styles.contador}
              >
                <Text
                  testID={`contador-${status}`}
                  style={[
                    styles.numeroContador,
                    { color: CORES_STATUS[status] },
                  ]}
                >
                  {String(contagem[status])}
                </Text>

                <Text style={styles.rotuloContador}>
                  {ROTULOS[status]}
                </Text>
              </View>
            ))}
          </View>

          {/* Título da listagem */}
          <View style={styles.tituloSecao}>
            <Text style={styles.tituloLista}>
              Ocorrências
            </Text>

            <Text style={styles.textoSecundario}>
              {total} no total
            </Text>
          </View>

          {/* Filtros de status */}
          <View style={styles.filtros}>
            {FILTROS.map(item => {
              const selecionado =
                filtro === item.valor;

              return (
                <Pressable
                  key={item.valor}
                  testID={`filtro-${item.valor}`}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: selecionado,
                  }}
                  onPress={() =>
                    onFiltrar(item.valor)
                  }
                  style={[
                    styles.filtro,
                    selecionado &&
                      styles.filtroSelecionado,
                  ]}
                >
                  <Text
                    style={[
                      styles.textoFiltro,
                      selecionado &&
                        styles.textoFiltroSelecionado,
                    ]}
                  >
                    {item.rotulo}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Lista de ocorrências */}
          {ocorrencias.length === 0 ? (
            <View style={styles.estado}>
              <Text style={styles.textoSecundario}>
                Nenhuma ocorrência encontrada.
              </Text>
            </View>
          ) : (
            ocorrencias.map(ocorrencia => {
              const disponiveis = proximosStatus(
                ocorrencia.status
              );

              return (
                <View
                  key={ocorrencia.id}
                  style={styles.card}
                >
                  <View style={styles.cardCabecalho}>
                    <Text style={styles.tipo}>
                      {ocorrencia.tipo}
                    </Text>

                    <View
                      style={[
                        styles.indicadorStatus,
                        {
                          backgroundColor:
                            FUNDOS_STATUS[
                              ocorrencia.status
                            ],
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.textoStatus,
                          {
                            color:
                              CORES_STATUS[
                                ocorrencia.status
                              ],
                          },
                        ]}
                      >
                        {ROTULOS[ocorrencia.status]}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.descricao}>
                    {ocorrencia.descricao}
                  </Text>

                  {ocorrencia.statusAtualizadoEm && (
                    <Text style={styles.data}>
                      Atualizado em{' '}
                      {new Date(
                        ocorrencia.statusAtualizadoEm
                      ).toLocaleString('pt-BR')}
                    </Text>
                  )}

                  {/* Alterações permitidas */}
                  {disponiveis.length > 0 && (
                    <View style={styles.acoes}>
                      {disponiveis.map(status => (
                        <Pressable
                          key={status}
                          testID={
                            `status-${ocorrencia.id}-${status}`
                          }
                          accessibilityRole="button"
                          accessibilityLabel={
                            `Alterar ocorrência ${ocorrencia.id} para ${ROTULOS[status]}`
                          }
                          style={[
                            styles.botaoStatus,
                            status === 'resolvido'
                              ? styles.botaoResolver
                              : styles.botaoAndamento,
                          ]}
                          onPress={() =>
                            onAlterarStatus(
                              ocorrencia.id,
                              status
                            )
                          }
                        >
                          <Text
                            style={[
                              styles.textoBotaoStatus,
                              {
                                color:
                                  status === 'resolvido'
                                    ? CORES.branco
                                    : CORES.azul,
                              },
                            ]}
                          >
                            {status === 'resolvido'
                              ? 'Resolver'
                              : 'Em andamento'}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  )}

                  {ocorrencia.status === 'resolvido' && (
                    <Text style={styles.finalizada}>
                      Ocorrência finalizada
                    </Text>
                  )}
                </View>
              );
            })
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: CORES.fundo,
  },

  conteudo: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },

  cabecalho: {
    backgroundColor: CORES.azul,
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },

  marca: {
    color: CORES.branco,
    fontSize: 14,
    fontWeight: '600',
  },

  titulo: {
    color: CORES.branco,
    fontSize: 25,
    fontWeight: '700',
  },

  subtitulo: {
    color: '#DCE6F5',
    fontSize: 13,
  },

  contadores: {
    flexDirection: 'row',
    gap: 8,
  },

  contador: {
    flex: 1,
    backgroundColor: CORES.branco,
    borderWidth: 1,
    borderColor: CORES.borda,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },

  numeroContador: {
    fontSize: 28,
    fontWeight: '700',
  },

  rotuloContador: {
    color: CORES.secundario,
    fontSize: 12,
  },

  tituloSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  tituloLista: {
    fontSize: 19,
    fontWeight: '700',
    color: CORES.texto,
  },

  textoSecundario: {
    color: CORES.secundario,
    fontSize: 14,
  },

  filtros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  filtro: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: CORES.borda,
    backgroundColor: CORES.branco,
  },

  filtroSelecionado: {
    backgroundColor: CORES.azul,
    borderColor: CORES.azul,
  },

  textoFiltro: {
    color: CORES.secundario,
    fontSize: 12,
    fontWeight: '600',
  },

  textoFiltroSelecionado: {
    color: CORES.branco,
  },

  card: {
    backgroundColor: CORES.branco,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 16,
    gap: 12,
  },

  cardCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },

  tipo: {
    fontSize: 13,
    color: CORES.secundario,
    fontWeight: '600',
  },

  indicadorStatus: {
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  textoStatus: {
    fontSize: 11,
    fontWeight: '600',
  },

  descricao: {
    fontSize: 16,
    fontWeight: '600',
    color: CORES.texto,
  },

  data: {
    fontSize: 12,
    color: CORES.secundario,
  },

  acoes: {
    borderTopWidth: 1,
    borderTopColor: CORES.borda,
    paddingTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  botaoStatus: {
    flex: 1,
    minHeight: 44,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  botaoAndamento: {
    borderWidth: 1,
    borderColor: CORES.azul,
    backgroundColor: CORES.branco,
  },

  botaoResolver: {
    backgroundColor: CORES.verde,
  },

  textoBotaoStatus: {
    fontSize: 13,
    fontWeight: '600',
  },

  finalizada: {
    color: CORES.verde,
    fontSize: 12,
    fontWeight: '600',
  },

  estado: {
    backgroundColor: CORES.branco,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: CORES.borda,
    padding: 24,
    alignItems: 'center',
    gap: 16,
  },

  textoErro: {
    color: CORES.erro,
    textAlign: 'center',
    fontSize: 14,
  },

  botaoPrimario: {
    backgroundColor: CORES.azul,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },

  textoBotaoPrimario: {
    color: CORES.branco,
    fontWeight: '600',
    fontSize: 14,
  },
});
