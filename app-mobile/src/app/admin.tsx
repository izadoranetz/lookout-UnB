import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import TelaPainelAdmin from "../components/admin/TelaPainelAdmin";
import TelaConfiguracoesAdmin from "../components/admin/TelaConfiguracoesAdmin";
import { useSessao } from "../contexts/SessaoContext";
import { alturas, cores, espaco, raio, tipografia } from "../theme";

export default function Admin() {
  const { token, usuario } = useSessao();
  const [configuracoesAbertas, setConfiguracoesAbertas] = useState(false);

  if (!token || usuario?.perfil !== "administrador") {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.bloqueio}>
          <Text style={styles.titulo}>Acesso restrito</Text>
          <Text style={styles.mensagem}>
            Esta área está disponível somente para administradores.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace("/")}
            style={styles.botao}
          >
            <Text style={styles.textoBotao}>Voltar ao mapa</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (configuracoesAbertas) {
    return (
      <TelaConfiguracoesAdmin
        token={token}
        onVoltar={() => setConfiguracoesAbertas(false)}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={styles.voltar}
      >
        <Text style={styles.textoVoltar}>← Voltar ao mapa</Text>
      </Pressable>
      <View style={styles.painel}>
        <TelaPainelAdmin
          token={token}
          onAbrirConfiguracoes={() => setConfiguracoesAbertas(true)}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  voltar: {
    minHeight: alturas.alvoToque,
    justifyContent: "center",
    paddingHorizontal: espaco.lg,
  },
  textoVoltar: {
    ...tipografia.rotulo,
    color: cores.primaria,
  },
  painel: {
    flex: 1,
  },
  bloqueio: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: espaco.xl,
    gap: espaco.md,
  },
  titulo: {
    ...tipografia.tituloTela,
    color: cores.texto,
  },
  mensagem: {
    ...tipografia.corpo,
    color: cores.textoSecundario,
    textAlign: "center",
  },
  botao: {
    minHeight: alturas.alvoToque,
    justifyContent: "center",
    paddingHorizontal: espaco.lg,
    borderRadius: raio.campo,
    backgroundColor: cores.primaria,
  },
  textoBotao: {
    ...tipografia.rotulo,
    color: cores.superficie,
  },
});
