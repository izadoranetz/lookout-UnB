
import React from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import TelaAdministrativa from "./TelaAdministrativa";

import {
  cores,
  estilos,
} from "./estilosConfiguracoes";

export interface TelaPainelAdminProps {
  token: string;
  onAbrirConfiguracoes: () => void;
}

export default function TelaPainelAdmin({
  token,
  onAbrirConfiguracoes,
}: TelaPainelAdminProps) {
  return (
    <View style={styles.container}>
      <TelaAdministrativa token={token} />

      <View style={styles.rodape}>
        <Pressable
          testID="abrir-configuracoes"
          accessibilityRole="button"
          onPress={onAbrirConfiguracoes}
          style={[
            estilos.botao,
            estilos.secundario,
          ]}
        >
          <Text style={estilos.textoSecundario}>
            Gerenciar tipos e áreas →
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  rodape: {
    backgroundColor: cores.superficie,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    padding: 16,
  },
});
