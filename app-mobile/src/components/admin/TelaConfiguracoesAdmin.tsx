import { Text } from '../Tipografia';
import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from "react-native";
import GerenciarTipos from "./GerenciarTipos";
import GerenciarAreas from "./GerenciarAreas";
import { useConfiguracoesAdmin } from "../../hooks/admin/useConfiguracoesAdmin";
import { estilos } from "./estilosConfiguracoes";
import { cores, espaco, raio, alturas, tipografia, medidas, layout } from "../../theme/admin";

export interface TelaConfiguracoesAdminProps { token: string; onVoltar?: () => void; }
type AbaConfiguracoes = "tipos" | "areas";

export default function TelaConfiguracoesAdmin({ token, onVoltar }: TelaConfiguracoesAdminProps) {
  return <ConteudoConfiguracoes key={token} token={token} onVoltar={onVoltar} />;
}

function ConteudoConfiguracoes({ token, onVoltar }: TelaConfiguracoesAdminProps) {
  const estado = useConfiguracoesAdmin(token);
  const [aba, setAba] = useState<AbaConfiguracoes>("tipos");
  function alterarAba(novaAba: AbaConfiguracoes) {
    if (estado.salvando) return;
    setAba(novaAba);
  }
  const abas: { id: AbaConfiguracoes; rotulo: string }[] = [
    { id: "tipos", rotulo: "Tipos de ocorrências" },
    { id: "areas", rotulo: "Áreas de atuação" },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
      <View style={styles.cabecalho}>
        {onVoltar && (
          <Pressable testID="voltar-configuracoes" accessibilityRole="button" accessibilityLabel="Voltar ao painel administrativo"
            disabled={estado.salvando} onPress={onVoltar} style={[styles.voltar, estado.salvando && estilos.desabilitado]}>
            <Text style={styles.textoVoltar}>← Painel administrativo</Text>
          </Pressable>
        )}
        <Text accessibilityRole="header" style={styles.titulo}>Configurações</Text>
        <Text style={styles.subtitulo}>Gerenciamento de tipos e áreas</Text>
      </View>
      <View style={styles.abas}>
        {abas.map(item => {
          const selecionada = aba === item.id;
          return (
            <Pressable key={item.id} testID={`aba-${item.id}`} accessibilityRole="tab"
              accessibilityState={{ selected: selecionada, disabled: estado.salvando }} disabled={estado.salvando}
              onPress={() => alterarAba(item.id)} style={[styles.aba, selecionada && styles.abaSelecionada, estado.salvando && estilos.desabilitado]}>
              <Text style={[styles.textoAba, selecionada && styles.textoAbaSelecionada]}>{item.rotulo}</Text>
            </Pressable>
          );
        })}
      </View>
      {estado.carregando ? (
        <View style={styles.estado}>
          <ActivityIndicator testID="carregando-configuracoes" size="large" color={cores.primaria} />
          <Text style={estilos.descricao}>Carregando configurações...</Text>
        </View>
      ) : estado.erro ? (
        <View style={styles.estado}>
          <Text accessibilityRole="alert" style={estilos.erro}>{estado.erro}</Text>
          <Pressable accessibilityRole="button" onPress={estado.onRecarregar} style={[estilos.botao, estilos.primario]}>
            <Text style={estilos.textoPrimario}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {estado.erroOperacao && (
            <View accessibilityRole="alert" style={styles.avisoErro}>
              <Text style={estilos.erro}>{estado.erroOperacao}</Text>
            </View>
          )}
          {estado.salvando && (
            <View style={styles.salvando}>
              <ActivityIndicator size="small" color={cores.primaria} />
              <Text style={estilos.descricao}>Salvando alterações...</Text>
            </View>
          )}
          {aba === "tipos" ? (
            <GerenciarTipos tipos={estado.tipos} salvando={estado.salvando}
              onCriarTipo={estado.onCriarTipo} onEditarTipo={estado.onEditarTipo} onDesativarTipo={estado.onDesativarTipo} />
          ) : (
            <GerenciarAreas areas={estado.areas} salvando={estado.salvando}
              onCriarArea={estado.onCriarArea} onEditarArea={estado.onEditarArea} onRemoverArea={estado.onRemoverArea} />
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, gap: espaco.lg,width:"100%",maxWidth:layout.leitura,alignSelf:"center" },
  cabecalho: { paddingVertical:espaco.md, gap: espaco.sm },
  voltar: { minHeight: alturas.alvoToque, justifyContent: "center" },
  textoVoltar: { ...tipografia.rotulo, color: cores.primaria },
  titulo: { ...tipografia.tituloTela, color: cores.texto },
  subtitulo: { ...tipografia.secundario, color: cores.textoSecundario },
  abas: { flexDirection: "row", gap: espaco.xs, padding: espaco.xs, borderRadius: raio.campo, backgroundColor: cores.tinta },
  aba: { flex: 1, minHeight: alturas.alvoToque, borderRadius: raio.selo, justifyContent: "center", alignItems: "center", padding: espaco.sm },
  abaSelecionada: { backgroundColor: cores.superficie, borderWidth: medidas.borda, borderColor: cores.tintaBorda },
  textoAba: { ...tipografia.rotulo, color: cores.textoSecundario, textAlign: "center" },
  textoAbaSelecionada: { color: cores.primaria },
  estado: { backgroundColor: cores.superficie, borderRadius: raio.campo, borderWidth: medidas.borda, borderColor: cores.borda, padding: espaco.xl, alignItems: "center", gap: espaco.lg },
  avisoErro: { backgroundColor: cores.perigoFundo, borderWidth: medidas.borda, borderColor: cores.perigo, borderRadius: raio.campo, padding: espaco.md },
  salvando: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: espaco.sm, padding: espaco.md },
});
