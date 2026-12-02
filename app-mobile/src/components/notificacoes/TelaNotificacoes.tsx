import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import type { ReactNode } from "react";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  acompanharOcorrencia,
  deixarDeAcompanharOcorrencia,
  listarAcompanhamentos,
  listarNotificacoes,
  listarOcorrenciasAcompanhaveis,
  marcarNotificacaoLida,
  obterPreferenciasNotificacao,
  salvarPreferenciasNotificacao,
  type Notificacao,
  type OcorrenciaAcompanhavel,
  type PreferenciasNotificacao,
} from "../../api/notificacoes";
import { useSessao } from "../../contexts/SessaoContext";

const TIPOS_OCORRENCIA = [
  "Iluminação",
  "Infraestrutura",
  "Segurança",
  "Limpeza",
  "Outro",
];
const RAIOS_KM = [1, 2.5, 5, 10];
type Aba = "avisos" | "acompanhar" | "preferencias";

export default function TelaNotificacoes() {
  const router = useRouter();
  const { token } = useSessao();
  const [aba, setAba] = useState<Aba>("avisos");
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [carregandoAvisos, setCarregandoAvisos] = useState(false);
  const [erroAvisos, setErroAvisos] = useState<string | null>(null);
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaAcompanhavel[]>([]);
  const [acompanhadas, setAcompanhadas] = useState<string[]>([]);
  const [carregandoOcorrencias, setCarregandoOcorrencias] = useState(false);
  const [erroOcorrencias, setErroOcorrencias] = useState<string | null>(null);
  const [acaoOcorrencia, setAcaoOcorrencia] = useState<string | null>(null);
  const [preferencias, setPreferencias] = useState<PreferenciasNotificacao>({
    types: [],
    center: { lat: 0, lng: 0 },
    radiusKm: 2.5,
  });
  const [temCentro, setTemCentro] = useState(false);
  const [carregandoPreferencias, setCarregandoPreferencias] = useState(false);
  const [salvandoPreferencias, setSalvandoPreferencias] = useState(false);
  const [erroPreferencias, setErroPreferencias] = useState<string | null>(null);
  const [sucessoPreferencias, setSucessoPreferencias] = useState(false);

  const carregarAvisos = useCallback(async () => {
    setCarregandoAvisos(true);
    setErroAvisos(null);
    try {
      setNotificacoes(await listarNotificacoes(token));
    } catch (error) {
      setErroAvisos(
        error instanceof Error ? error.message : "Não foi possível carregar os avisos.",
      );
    } finally {
      setCarregandoAvisos(false);
    }
  }, [token]);

  const carregarOcorrencias = useCallback(async () => {
    setCarregandoOcorrencias(true);
    setErroOcorrencias(null);
    try {
      const [disponiveis, acompanhadasAgora] = await Promise.all([
        listarOcorrenciasAcompanhaveis(token),
        listarAcompanhamentos(token),
      ]);
      setOcorrencias(disponiveis);
      setAcompanhadas(acompanhadasAgora.map((item) => item.id));
    } catch (error) {
      setErroOcorrencias(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as ocorrências.",
      );
    } finally {
      setCarregandoOcorrencias(false);
    }
  }, [token]);

  const carregarPreferencias = useCallback(async () => {
    setCarregandoPreferencias(true);
    setErroPreferencias(null);
    setSucessoPreferencias(false);
    try {
      const salvas = await obterPreferenciasNotificacao(token);
      if (salvas) {
        setPreferencias(salvas);
        setTemCentro(true);
      } else {
        setPreferencias({
          types: [],
          center: { lat: 0, lng: 0 },
          radiusKm: 2.5,
        });
        setTemCentro(false);
      }
    } catch (error) {
      setErroPreferencias(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar as preferências.",
      );
    } finally {
      setCarregandoPreferencias(false);
    }
  }, [token]);

  useEffect(() => {
    let ativo = true;
    void Promise.resolve().then(() => {
      if (!ativo) return;
      if (aba === "avisos") void carregarAvisos();
      if (aba === "acompanhar") void carregarOcorrencias();
      if (aba === "preferencias") void carregarPreferencias();
    });

    return () => {
      ativo = false;
    };
  }, [
    aba,
    carregarAvisos,
    carregarOcorrencias,
    carregarPreferencias,
  ]);

  async function alternarAcompanhamento(ocorrenciaId: string) {
    setAcaoOcorrencia(ocorrenciaId);
    setErroOcorrencias(null);
    try {
      if (acompanhadas.includes(ocorrenciaId)) {
        await deixarDeAcompanharOcorrencia(token, ocorrenciaId);
        setAcompanhadas((atuais) =>
          atuais.filter((id) => id !== ocorrenciaId),
        );
      } else {
        await acompanharOcorrencia(token, ocorrenciaId);
        setAcompanhadas((atuais) => [...atuais, ocorrenciaId]);
      }
    } catch (error) {
      setErroOcorrencias(
        error instanceof Error
          ? error.message
          : "Não foi possível atualizar o acompanhamento.",
      );
    } finally {
      setAcaoOcorrencia(null);
    }
  }

  async function selecionarLocalizacao() {
    setErroPreferencias(null);
    setSucessoPreferencias(false);
    try {
      const permissao = await Location.requestForegroundPermissionsAsync();
      if (permissao.status !== "granted") {
        throw new Error("Permita o acesso à localização para definir a região.");
      }
      const localizacao = await Location.getCurrentPositionAsync({});
      setPreferencias((atuais) => ({
        ...atuais,
        center: {
          lat: localizacao.coords.latitude,
          lng: localizacao.coords.longitude,
        },
      }));
      setTemCentro(true);
    } catch (error) {
      setErroPreferencias(
        error instanceof Error
          ? error.message
          : "Não foi possível obter sua localização.",
      );
    }
  }

  async function salvarPreferencias() {
    setErroPreferencias(null);
    setSucessoPreferencias(false);
    if (preferencias.types.length === 0) {
      setErroPreferencias("Selecione ao menos um tipo de ocorrência.");
      return;
    }
    if (!temCentro) {
      setErroPreferencias("Defina o centro da região usando sua localização.");
      return;
    }

    setSalvandoPreferencias(true);
    try {
      const salvas = await salvarPreferenciasNotificacao(token, preferencias);
      setPreferencias(salvas);
      setSucessoPreferencias(true);
    } catch (error) {
      setErroPreferencias(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar as preferências.",
      );
    } finally {
      setSalvandoPreferencias(false);
    }
  }

  async function marcarComoLida(notificacao: Notificacao) {
    try {
      const atualizada = await marcarNotificacaoLida(token, notificacao.id);
      setNotificacoes((atuais) =>
        atuais.map((item) => (item.id === atualizada.id ? atualizada : item)),
      );
    } catch (error) {
      setErroAvisos(
        error instanceof Error
          ? error.message
          : "Não foi possível marcar o aviso como lido.",
      );
    }
  }

  function alternarTipo(tipo: string) {
    setSucessoPreferencias(false);
    setPreferencias((atuais) => ({
      ...atuais,
      types: atuais.types.includes(tipo)
        ? atuais.types.filter((item) => item !== tipo)
        : [...atuais.types, tipo],
    }));
  }

  return (
    <SafeAreaView style={styles.tela}>
      <View style={styles.cabecalho}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={styles.voltar}
          onPress={() => router.back()}
        >
          <Text style={styles.voltarTexto}>‹</Text>
        </Pressable>
        <Text style={styles.titulo}>Notificações</Text>
      </View>

      <View style={styles.abas}>
        <BotaoAba ativo={aba === "avisos"} titulo="Avisos" onPress={() => setAba("avisos")} />
        <BotaoAba
          ativo={aba === "acompanhar"}
          titulo="Acompanhar"
          onPress={() => setAba("acompanhar")}
        />
        <BotaoAba
          ativo={aba === "preferencias"}
          titulo="Preferências"
          onPress={() => setAba("preferencias")}
        />
      </View>

      {aba === "avisos" && (
        <ConteudoLista
          carregando={carregandoAvisos}
          erro={erroAvisos}
          vazio={notificacoes.length === 0}
          mensagemVazia="Nenhum aviso recebido."
          tentarNovamente={() => void carregarAvisos()}
        >
          <FlatList
            data={notificacoes}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.lista}
            renderItem={({ item }) => (
              <View style={styles.cartao}>
                <Text style={styles.cartaoTitulo}>{item.title}</Text>
                <Text style={styles.texto}>{item.body}</Text>
                <Text style={styles.data}>
                  {new Date(item.createdAt).toLocaleString("pt-BR")}
                </Text>
                {!item.read && (
                  <Pressable
                    accessibilityRole="button"
                    style={styles.botaoSecundario}
                    onPress={() => void marcarComoLida(item)}
                  >
                    <Text style={styles.botaoSecundarioTexto}>Marcar como lida</Text>
                  </Pressable>
                )}
              </View>
            )}
          />
        </ConteudoLista>
      )}

      {aba === "acompanhar" && (
        <ConteudoLista
          carregando={carregandoOcorrencias}
          erro={erroOcorrencias}
          vazio={ocorrencias.length === 0}
          mensagemVazia="Não há ocorrências disponíveis para acompanhar."
          tentarNovamente={() => void carregarOcorrencias()}
        >
          <FlatList
            data={ocorrencias}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.lista}
            renderItem={({ item }) => {
              const seguindo = acompanhadas.includes(item.id);
              return (
                <View style={styles.cartao}>
                  <Text style={styles.cartaoTitulo}>{item.type}</Text>
                  <Text style={styles.texto}>{item.description}</Text>
                  <Text style={styles.data}>
                    Status: {item.status || "aberta"}
                  </Text>
                  {item.lat !== null && item.lng !== null && (
                    <Text style={styles.data}>
                      Localização: {item.lat.toFixed(5)}, {item.lng.toFixed(5)}
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    style={[
                      styles.botaoAcao,
                      seguindo && styles.botaoParar,
                      acaoOcorrencia === item.id && styles.botaoDesabilitado,
                    ]}
                    disabled={acaoOcorrencia === item.id}
                    onPress={() => void alternarAcompanhamento(item.id)}
                  >
                    {acaoOcorrencia === item.id ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.botaoAcaoTexto}>
                        {seguindo ? "Deixar de acompanhar" : "Acompanhar"}
                      </Text>
                    )}
                  </Pressable>
                </View>
              );
            }}
          />
        </ConteudoLista>
      )}

      {aba === "preferencias" && (
        <View style={styles.painel}>
          {carregandoPreferencias ? (
            <View style={styles.estado}>
              <ActivityIndicator size="large" />
              <Text>Carregando preferências...</Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.lista}>
              <View>
                  <Text style={styles.instrucao}>
                    Escolha os tipos e a região para receber avisos de novas ocorrências.
                  </Text>
                  <Text style={styles.rotulo}>Tipos de ocorrência</Text>
                  <View style={styles.tipos}>
                    {TIPOS_OCORRENCIA.map((tipo) => {
                      const selecionado = preferencias.types.includes(tipo);
                      return (
                        <Pressable
                          key={tipo}
                          accessibilityRole="button"
                          accessibilityState={{ selected: selecionado }}
                          style={[
                            styles.tipo,
                            selecionado && styles.tipoSelecionado,
                          ]}
                          onPress={() => alternarTipo(tipo)}
                        >
                          <Text
                            style={[
                              styles.tipoTexto,
                              selecionado && styles.tipoTextoSelecionado,
                            ]}
                          >
                            {tipo}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <Text style={styles.rotulo}>Região</Text>
                  <Pressable
                    accessibilityRole="button"
                    style={styles.botaoSecundario}
                    onPress={() => void selecionarLocalizacao()}
                  >
                    <Text style={styles.botaoSecundarioTexto}>
                      {temCentro ? "Atualizar minha localização" : "Usar minha localização"}
                    </Text>
                  </Pressable>
                  {temCentro && (
                    <Text style={styles.data}>
                      Centro: {preferencias.center.lat.toFixed(5)},{" "}
                      {preferencias.center.lng.toFixed(5)}
                    </Text>
                  )}

                  <Text style={styles.rotulo}>Raio de interesse</Text>
                  <View style={styles.tipos}>
                    {RAIOS_KM.map((raio) => {
                      const selecionado = preferencias.radiusKm === raio;
                      return (
                        <Pressable
                          key={raio}
                          accessibilityRole="button"
                          accessibilityState={{ selected: selecionado }}
                          style={[
                            styles.tipo,
                            selecionado && styles.tipoSelecionado,
                          ]}
                          onPress={() => {
                            setSucessoPreferencias(false);
                            setPreferencias((atuais) => ({
                              ...atuais,
                              radiusKm: raio,
                            }));
                          }}
                        >
                          <Text
                            style={[
                              styles.tipoTexto,
                              selecionado && styles.tipoTextoSelecionado,
                            ]}
                          >
                            {raio} km
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  {erroPreferencias && (
                    <Text accessibilityRole="alert" style={styles.erro}>
                      {erroPreferencias}
                    </Text>
                  )}
                  {sucessoPreferencias && (
                    <Text style={styles.sucesso}>
                      Preferências salvas.
                    </Text>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    style={[
                      styles.botaoAcao,
                      salvandoPreferencias && styles.botaoDesabilitado,
                    ]}
                    onPress={() => void salvarPreferencias()}
                    disabled={salvandoPreferencias}
                  >
                    {salvandoPreferencias ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.botaoAcaoTexto}>Salvar preferências</Text>
                    )}
                  </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

function BotaoAba({
  ativo,
  titulo,
  onPress,
}: {
  ativo: boolean;
  titulo: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: ativo }}
      style={[styles.aba, ativo && styles.abaAtiva]}
      onPress={onPress}
    >
      <Text style={[styles.abaTexto, ativo && styles.abaTextoAtivo]}>
        {titulo}
      </Text>
    </Pressable>
  );
}

function ConteudoLista({
  carregando,
  erro,
  vazio,
  mensagemVazia,
  tentarNovamente,
  children,
}: {
  carregando: boolean;
  erro: string | null;
  vazio: boolean;
  mensagemVazia: string;
  tentarNovamente: () => void;
  children: ReactNode;
}) {
  if (carregando) {
    return (
      <View style={styles.estado}>
        <ActivityIndicator size="large" />
        <Text>Carregando...</Text>
      </View>
    );
  }
  if (erro) {
    return (
      <View style={styles.estado}>
        <Text accessibilityRole="alert">{erro}</Text>
        <Pressable
          accessibilityRole="button"
          style={styles.botaoAcao}
          onPress={tentarNovamente}
        >
          <Text style={styles.botaoAcaoTexto}>Tentar novamente</Text>
        </Pressable>
      </View>
    );
  }
  if (vazio) {
    return (
      <View style={styles.estado}>
        <Text>{mensagemVazia}</Text>
      </View>
    );
  }
  return <>{children}</>;
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: "#f7f8fa" },
  cabecalho: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 12,
    backgroundColor: "#fff",
  },
  voltar: { width: 40, height: 44, justifyContent: "center" },
  voltarTexto: { fontSize: 36, color: "#208AEF" },
  titulo: { fontSize: 20, fontWeight: "700", color: "#222" },
  abas: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
  },
  aba: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  abaAtiva: { borderBottomColor: "#208AEF" },
  abaTexto: { color: "#666", fontSize: 13, fontWeight: "600" },
  abaTextoAtivo: { color: "#208AEF" },
  painel: { flex: 1 },
  lista: { padding: 16, paddingBottom: 32 },
  cartao: {
    marginBottom: 12,
    padding: 16,
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e3e5e8",
  },
  cartaoTitulo: { fontSize: 16, fontWeight: "700", color: "#222" },
  texto: { fontSize: 15, color: "#333" },
  data: { fontSize: 12, color: "#666" },
  estado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    padding: 24,
  },
  botaoAcao: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: "#208AEF",
  },
  botaoAcaoTexto: { color: "#fff", fontWeight: "700" },
  botaoParar: { backgroundColor: "#666" },
  botaoDesabilitado: { opacity: 0.6 },
  botaoSecundario: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#208AEF",
    borderRadius: 10,
  },
  botaoSecundarioTexto: { color: "#208AEF", fontWeight: "600" },
  instrucao: { color: "#555", fontSize: 14, lineHeight: 20 },
  rotulo: { marginTop: 22, marginBottom: 10, fontSize: 15, fontWeight: "700" },
  tipos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tipo: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#b0b0b0",
    borderRadius: 20,
  },
  tipoSelecionado: { backgroundColor: "#208AEF", borderColor: "#208AEF" },
  tipoTexto: { color: "#333" },
  tipoTextoSelecionado: { color: "#fff", fontWeight: "700" },
  erro: { marginTop: 16, color: "#b42318" },
  sucesso: { marginTop: 16, color: "#16794b" },
});
