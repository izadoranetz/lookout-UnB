
import React, { useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import GerenciarTipos from "./GerenciarTipos";
import GerenciarAreas from "./GerenciarAreas";

import {
  useConfiguracoesAdmin,
} from "../../hooks/admin/useConfiguracoesAdmin";

import {
  cores,
  estilos,
} from "./estilosConfiguracoes";

export interface TelaConfiguracoesAdminProps {
  token: string;
  onVoltar?: () => void;
}

type AbaConfiguracoes = "tipos" | "areas";

export default function TelaConfiguracoesAdmin({
  token,
  onVoltar,
}: TelaConfiguracoesAdminProps) {
  return (
    <ConteudoConfiguracoes
      key={token}
      token={token}
      onVoltar={onVoltar}
    />
  );
}

function ConteudoConfiguracoes({
  token,
  onVoltar,
}: TelaConfiguracoesAdminProps) {
  const estado = useConfiguracoesAdmin(token);

  const [aba, setAba] =
    useState<AbaConfiguracoes>("tipos");

  function alterarAba(
    novaAba: AbaConfiguracoes
  ) {
    if (estado.salvando) {
      return;
    }

    setAba(novaAba);
  }

  const abas: {
    id: AbaConfiguracoes;
    rotulo: string;
  }[] = [
    {
      id: "tipos",
      rotulo: "Tipos de ocorrências",
    },
    {
      id: "areas",
      rotulo: "Áreas de atuação",
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}
      keyboardShouldPersistTaps="handled"
    >
      {/* Cabeçalho */}
      <View style={styles.cabecalho}>
        {onVoltar && (
          <Pressable
            testID="voltar-configuracoes"
            accessibilityRole="button"
            accessibilityLabel="Voltar ao painel administrativo"
            disabled={estado.salvando}
            onPress={onVoltar}
            style={[
              styles.voltar,
              estado.salvando &&
                estilos.desabilitado,
            ]}
          >
            <Text style={styles.textoVoltar}>
              ← Painel administrativo
            </Text>
          </Pressable>
        )}

        <Text
          accessibilityRole="header"
          style={styles.titulo}
        >
          Configurações
        </Text>

        <Text style={styles.subtitulo}>
          Gerenciamento de tipos e áreas
        </Text>
      </View>

      {/* Abas de navegação */}
      <View style={styles.abas}>
        {abas.map(item => {
          const selecionada =
            aba === item.id;

          return (
            <Pressable
              key={item.id}
              testID={`aba-${item.id}`}
              accessibilityRole="tab"
              accessibilityState={{
                selected: selecionada,
                disabled: estado.salvando,
              }}
              disabled={estado.salvando}
              onPress={() =>
                alterarAba(item.id)
              }
              style={[
                styles.aba,
                selecionada &&
                  styles.abaSelecionada,
                estado.salvando &&
                  estilos.desabilitado,
              ]}
            >
              <Text
                style={[
                  styles.textoAba,
                  selecionada &&
                    styles.textoAbaSelecionada,
                ]}
              >
                {item.rotulo}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Carregamento inicial */}
      {estado.carregando ? (
        <View style={styles.estado}>
          <ActivityIndicator
            testID="carregando-configuracoes"
            size="large"
            color={cores.primaria}
          />

          <Text style={estilos.descricao}>
            Carregando configurações...
          </Text>
        </View>
      ) : estado.erro ? (
        /* Falha no carregamento */
        <View style={styles.estado}>
          <Text
            accessibilityRole="alert"
            style={estilos.erro}
          >
            {estado.erro}
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={estado.onRecarregar}
            style={[
              estilos.botao,
              estilos.primario,
            ]}
          >
            <Text style={estilos.textoPrimario}>
              Tentar novamente
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* Erros de cadastro e edição */}
          {estado.erroOperacao && (
            <View
              accessibilityRole="alert"
              style={styles.avisoErro}
            >
              <Text style={estilos.erro}>
                {estado.erroOperacao}
              </Text>
            </View>
          )}

          {/* Operação em andamento */}
          {estado.salvando && (
            <View style={styles.salvando}>
              <ActivityIndicator
                size="small"
                color={cores.primaria}
              />

              <Text style={estilos.descricao}>
                Salvando alterações...
              </Text>
            </View>
          )}

          {/* Conteúdo da aba selecionada */}
          {aba === "tipos" ? (
            <GerenciarTipos
              tipos={estado.tipos}
              salvando={estado.salvando}
              onCriarTipo={
                estado.onCriarTipo
              }
              onEditarTipo={
                estado.onEditarTipo
              }
              onDesativarTipo={
                estado.onDesativarTipo
              }
            />
          ) : (
            <GerenciarAreas
              areas={estado.areas}
              salvando={estado.salvando}
              onCriarArea={
                estado.onCriarArea
              }
              onEditarArea={
                estado.onEditarArea
              }
              onRemoverArea={
                estado.onRemoverArea
              }
            />
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },

  conteudo: {
    padding: 16,
    paddingBottom: 32,
    gap: 16,
  },

  cabecalho: {
    backgroundColor: cores.primaria,
    borderRadius: 12,
    padding: 24,
    gap: 8,
  },

  voltar: {
    minHeight: 44,
    justifyContent: "center",
  },

  textoVoltar: {
    fontSize: 14,
    lineHeight: 20,
    color: cores.superficie,
    fontWeight: "600",
  },

  titulo: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "700",
    color: cores.superficie,
  },

  subtitulo: {
    fontSize: 14,
    lineHeight: 20,
    color: cores.superficie,
  },

  abas: {
    flexDirection: "row",
    gap: 8,
  },

  aba: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.primaria,
    backgroundColor: cores.superficie,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
  },

  abaSelecionada: {
    backgroundColor: cores.primaria,
  },

  textoAba: {
    color: cores.primaria,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    textAlign: "center",
  },

  textoAbaSelecionada: {
    color: cores.superficie,
  },

  estado: {
    backgroundColor: cores.superficie,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 24,
    alignItems: "center",
    gap: 16,
  },

  avisoErro: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.perigo,
    borderRadius: 12,
    padding: 12,
  },

  salvando: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
  },
});
