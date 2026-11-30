import * as Location from "expo-location";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import MapView from "react-native-maps";

type Ocorrencia = {
  id: string;
  tipo: string;
  descricao: string;
  latitude: number | null;
  longitude: number | null;
  criadaEm: string;
};

// vai pro Centro de Brasília se a permissão de localização for negada
const posicao_padrao = { latitude: -15.7801, longitude: -47.9292 };
const tipos_ocorrencia = [
  "Iluminação",
  "Infraestrutura",
  "Segurança",
  "Limpeza",
  "Outro",
];

function obterUrlApi() {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (Platform.OS === "android") {
    return "http://10.0.2.2:3000";
  }
  return "http://localhost:3000";
}

type RotaNotificacao =
  | "/acompanhadas"
  | "/notificacoes"
  | "/preferencias-notificacao";

export default function Mapa() {
  const [posicao, setPosicao] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [menuAberto, setMenuAberto] = useState(false);
  const [registroAberto, setRegistroAberto] = useState(false);
  const [historicoAberto, setHistoricoAberto] = useState(false);
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [carregandoHistorico, setCarregandoHistorico] = useState(false);
  const [erroHistorico, setErroHistorico] = useState<string | null>(null);
  const [tipo, setTipo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setPosicao(posicao_padrao);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setPosicao({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });
    })();
  }, []);

  async function carregarHistorico() {
    setCarregandoHistorico(true);
    setErroHistorico(null);

    try {
      const response = await fetch(`${obterUrlApi()}/ocorrencias`);
      if (!response.ok) {
        const body = await response.json();
        throw new Error(body.error || "Não foi possível carregar o histórico.");
      }

      const lista: Ocorrencia[] = await response.json();
      setOcorrencias(lista);
    } catch (error) {
      setErroHistorico(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar o histórico.",
      );
    } finally {
      setCarregandoHistorico(false);
    }
  }

  function opcaoMenu(nome: string) {
    setMenuAberto(false);
    if (nome === "Registrar ocorrência") {
      setRegistroAberto(true);
      return;
    }
    if (nome === "Histórico de ocorrências") {
      setHistoricoAberto(true);
      void carregarHistorico();
      return;
    }
    Alert.alert(nome, "Em breve");
  }

  async function registrarOcorrencia() {
    if (!posicao) {
      Alert.alert(
        "Localização indisponível",
        "Aguarde a localização ser obtida.",
      );
      return;
    }
    if (!tipo) {
      Alert.alert("Selecione o tipo", "Escolha o tipo da ocorrência.");
      return;
    }
    if (!descricao.trim()) {
      Alert.alert("Informe a descrição", "Descreva o que aconteceu.");
      return;
    }

    setSalvando(true);
    try {
      const response = await fetch(`${obterUrlApi()}/ocorrencias`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tipo,
          descricao: descricao.trim(),
          latitude: posicao.latitude,
          longitude: posicao.longitude,
        }),
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.error || "Não foi possível salvar a ocorrência.");
      }

      setRegistroAberto(false);
      setTipo("");
      setDescricao("");
      Alert.alert("Ocorrência registrada", "Sua ocorrência foi salva.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível conectar à API.";
      Alert.alert("Erro", message);
    } finally {
      setSalvando(false);
    }
    function irPara(rota: RotaNotificacao) {
      setMenuAberto(false);
      router.push(rota);
    }

    if (!posicao) {
      return (
        <View style={styles.centro}>
          <ActivityIndicator size="large" />
          <Text>Obtendo localização...</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <MapView
          style={StyleSheet.absoluteFill}
          initialRegion={{
            ...posicao,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          showsUserLocation
          showsMyLocationButton
        />

        <Pressable
          accessibilityLabel="Abrir menu"
          accessibilityRole="button"
          style={styles.botaoMenu}
          onPress={() => setMenuAberto(true)}
        >
          <Text style={styles.botaoMenuTexto}>☰</Text>
        </Pressable>

        <Modal
          visible={menuAberto}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuAberto(false)}
        >
          <Pressable
            style={styles.fundoModal}
            onPress={() => setMenuAberto(false)}
          >
            <View style={styles.menu}>
              <Pressable
                accessibilityRole="button"
                style={styles.item}
                onPress={() => opcaoMenu("Registrar ocorrência")}
              >
                <Text style={styles.itemTexto}>Registrar ocorrência</Text>
              </Pressable>
              <Pressable
                style={styles.item}
                onPress={() => opcaoMenu("Info do usuário")}
              >
                <Text style={styles.itemTexto}>Info do usuário</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                style={styles.item}
                onPress={() => {
                  setMenuAberto(false);
                  router.push("/estatisticas" as never);
                }}
              >
                <Text style={styles.itemTexto}>Estatísticas</Text>
              </Pressable>
              <Pressable
                style={styles.item}
                onPress={() => opcaoMenu("Histórico de ocorrências")}
              >
                <Text style={styles.itemTexto}>Histórico de ocorrências</Text>
              </Pressable>
              <Pressable
                style={styles.item}
                onPress={() => irPara("/acompanhadas")}
              >
                <Text style={styles.itemTexto}>Acompanhadas</Text>
              </Pressable>
              <Pressable
                style={styles.item}
                onPress={() => irPara("/notificacoes")}
              >
                <Text style={styles.itemTexto}>Notificações</Text>
              </Pressable>
              <Pressable
                style={styles.item}
                onPress={() => irPara("/preferencias-notificacao")}
              >
                <Text style={styles.itemTexto}>
                  Preferências de notificação
                </Text>
              </Pressable>
              <Pressable style={styles.item} onPress={() => opcaoMenu("Sair")}>
                <Text style={[styles.itemTexto, { color: "#e53935" }]}>
                  Sair
                </Text>
              </Pressable>
            </View>
          </Pressable>
        </Modal>

        <Modal
          visible={historicoAberto}
          transparent
          animationType="slide"
          onRequestClose={() => setHistoricoAberto(false)}
        >
          <View style={styles.registroFundo}>
            <View style={styles.registro}>
              <View style={styles.historicoCabecalho}>
                <Text style={styles.titulo}>Histórico de ocorrências</Text>
                <Pressable
                  accessibilityLabel="Fechar histórico"
                  accessibilityRole="button"
                  onPress={() => setHistoricoAberto(false)}
                >
                  <Text style={styles.historicoFechar}>Fechar</Text>
                </Pressable>
              </View>

              {carregandoHistorico ? (
                <View style={styles.historicoEstado}>
                  <ActivityIndicator size="large" />
                  <Text>Carregando histórico...</Text>
                </View>
              ) : erroHistorico ? (
                <View style={styles.historicoEstado}>
                  <Text accessibilityRole="alert">{erroHistorico}</Text>
                  <Pressable
                    accessibilityRole="button"
                    style={styles.historicoTentarNovamente}
                    onPress={() => void carregarHistorico()}
                  >
                    <Text style={styles.historicoTentarNovamenteTexto}>
                      Tentar novamente
                    </Text>
                  </Pressable>
                </View>
              ) : ocorrencias.length === 0 ? (
                <View style={styles.historicoEstado}>
                  <Text>Nenhuma ocorrência registrada.</Text>
                </View>
              ) : (
                <FlatList
                  data={ocorrencias}
                  keyExtractor={(ocorrencia) => ocorrencia.id}
                  contentContainerStyle={styles.historicoLista}
                  renderItem={({ item }) => (
                    <View style={styles.ocorrenciaCard}>
                      <Text style={styles.ocorrenciaTipo}>{item.tipo}</Text>
                      <Text style={styles.ocorrenciaData}>
                        {new Date(item.criadaEm).toLocaleString("pt-BR")}
                      </Text>
                      <Text style={styles.ocorrenciaDescricao}>
                        {item.descricao}
                      </Text>
                      <Text style={styles.ocorrenciaLocalizacao}>
                        {item.latitude !== null && item.longitude !== null
                          ? `Localização: ${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}`
                          : "Localização indisponível"}
                      </Text>
                    </View>
                  )}
                />
              )}
            </View>
          </View>
        </Modal>

        <Modal
          visible={registroAberto}
          transparent
          animationType="slide"
          onRequestClose={() => setRegistroAberto(false)}
        >
          <View style={styles.registroFundo}>
            <View style={styles.registro}>
              <Text style={styles.titulo}>Nova ocorrência</Text>
              <ScrollView
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.registroConteudo}
              >
                <Text style={styles.label}>Tipo</Text>
                <View style={styles.tipos}>
                  {tipos_ocorrencia.map((opcao) => {
                    const selecionado = tipo === opcao;
                    return (
                      <Pressable
                        key={opcao}
                        accessibilityRole="button"
                        style={[
                          styles.tipo,
                          selecionado && styles.tipoSelecionado,
                        ]}
                        onPress={() => setTipo(opcao)}
                      >
                        <Text
                          style={[
                            styles.tipoTexto,
                            selecionado && styles.tipoTextoSelecionado,
                          ]}
                        >
                          {opcao}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <Text style={styles.label}>Descrição</Text>
                <TextInput
                  style={styles.descricao}
                  value={descricao}
                  onChangeText={setDescricao}
                  placeholder="Descreva a ocorrência"
                  multiline
                  textAlignVertical="top"
                />

                <View style={styles.acoes}>
                  <Pressable
                    accessibilityRole="button"
                    style={styles.botaoCancelar}
                    onPress={() => setRegistroAberto(false)}
                    disabled={salvando}
                  >
                    <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    style={[
                      styles.botaoSalvar,
                      salvando && styles.botaoDesabilitado,
                    ]}
                    onPress={registrarOcorrencia}
                    disabled={salvando}
                  >
                    {salvando ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.botaoSalvarTexto}>Salvar</Text>
                    )}
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  const styles = StyleSheet.create({
    container: { flex: 1 },
    centro: { flex: 1, alignItems: "center", justifyContent: "center", gap: 8 },
    botaoMenu: {
      position: "absolute",
      top: 56,
      left: 16,
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: "#fff",
      alignItems: "center",
      justifyContent: "center",
      elevation: 4,
    },
    botaoMenuTexto: { fontSize: 22 },
    fundoModal: { flex: 1, backgroundColor: "rgba(0,0,0,0.3)" },
    menu: {
      marginTop: 108,
      marginLeft: 16,
      width: 270,
      backgroundColor: "#fff",
      borderRadius: 12,
      paddingVertical: 8,
      elevation: 6,
    },
    item: { paddingVertical: 14, paddingHorizontal: 16 },
    itemTexto: { fontSize: 16 },
    registroFundo: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(0,0,0,0.35)",
    },
    registro: {
      maxHeight: "85%",
      backgroundColor: "#fff",
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    historicoCabecalho: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingRight: 20,
    },
    historicoFechar: { color: "#208AEF", fontWeight: "600" },
    historicoEstado: {
      minHeight: 180,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      padding: 20,
    },
    historicoTentarNovamente: {
      borderRadius: 10,
      backgroundColor: "#208AEF",
      paddingHorizontal: 16,
      paddingVertical: 10,
    },
    historicoTentarNovamenteTexto: { color: "#fff", fontWeight: "600" },
    historicoLista: { paddingHorizontal: 20, paddingBottom: 24 },
    ocorrenciaCard: {
      marginTop: 12,
      borderWidth: 1,
      borderColor: "#ddd",
      borderRadius: 10,
      padding: 14,
      gap: 6,
    },
    ocorrenciaTipo: { fontSize: 16, fontWeight: "700" },
    ocorrenciaData: { color: "#666", fontSize: 12 },
    ocorrenciaDescricao: { fontSize: 15 },
    ocorrenciaLocalizacao: { color: "#666", fontSize: 12 },
    titulo: {
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 8,
      fontSize: 20,
      fontWeight: "700",
    },
    registroConteudo: { paddingHorizontal: 20, paddingBottom: 24 },
    label: { marginTop: 12, marginBottom: 8, fontSize: 15, fontWeight: "600" },
    tipos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    tipo: {
      borderWidth: 1,
      borderColor: "#b0b0b0",
      borderRadius: 18,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    tipoSelecionado: { backgroundColor: "#208AEF", borderColor: "#208AEF" },
    tipoTexto: { color: "#333" },
    tipoTextoSelecionado: { color: "#fff", fontWeight: "700" },
    descricao: {
      minHeight: 120,
      borderWidth: 1,
      borderColor: "#bbb",
      borderRadius: 10,
      padding: 12,
      fontSize: 16,
    },
    acoes: { flexDirection: "row", gap: 12, marginTop: 18 },
    botaoCancelar: {
      flex: 1,
      height: 48,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: "#bbb",
      alignItems: "center",
      justifyContent: "center",
    },
    botaoCancelarTexto: { fontSize: 16, color: "#444" },
    botaoSalvar: {
      flex: 1,
      height: 48,
      borderRadius: 10,
      backgroundColor: "#208AEF",
      alignItems: "center",
      justifyContent: "center",
    },
    botaoDesabilitado: { opacity: 0.65 },
    botaoSalvarTexto: { fontSize: 16, color: "#fff", fontWeight: "700" },
  });
}
