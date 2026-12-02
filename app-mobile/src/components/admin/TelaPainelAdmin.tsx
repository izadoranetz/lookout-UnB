import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import TelaAdministrativa from "./TelaAdministrativa";
import { estilos } from "./estilosConfiguracoes";
import { cores, espaco, medidas } from "../../theme/admin";

export interface TelaPainelAdminProps {
  token: string;
  onAbrirConfiguracoes: () => void;
  onDetalhar?: (id: string) => void;
}

export default function TelaPainelAdmin({ token, onAbrirConfiguracoes, onDetalhar }: TelaPainelAdminProps) {
  return (
    <View style={styles.container}>
      <TelaAdministrativa token={token} {...(onDetalhar ? {onDetalhar} : {})} />
      <View style={styles.rodape}>
        <Pressable testID="abrir-configuracoes" accessibilityRole="button" onPress={onAbrirConfiguracoes} style={[estilos.botao, estilos.secundario]}>
          <Text style={estilos.textoSecundario}>Gerenciar tipos e áreas →</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  rodape: { backgroundColor: cores.superficie, borderTopWidth: medidas.borda, borderTopColor: cores.borda, padding: espaco.lg },
});
