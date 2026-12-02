import { Text, TextInput } from '../Tipografia';

import React, {
  useState,
  useRef,
} from "react";

import {
  View,
  Pressable,
} from "react-native";

import type {
  EstadoConfiguracoesAdmin,
} from "../../hooks/admin/useConfiguracoesAdmin";

import type {
  TipoOcorrenciaAdmin,
} from "../../api/configuracoesAdmin";

import {
  cores,
  estilos,
} from "./estilosConfiguracoes";

export type GerenciarTiposProps = Pick<
  EstadoConfiguracoesAdmin,
  | "tipos"
  | "salvando"
  | "onCriarTipo"
  | "onEditarTipo"
  | "onDesativarTipo"
>;

export default function GerenciarTipos({
  tipos,
  salvando,
  onCriarTipo,
  onEditarTipo,
  onDesativarTipo,
}: GerenciarTiposProps) {
  const [
    formularioAberto,
    setFormularioAberto,
  ] = useState(false);

  const [editandoId, setEditandoId] =
    useState<string | null>(null);

  const [nome, setNome] =
    useState("");

  const [erro, setErro] =
    useState<string | null>(null);

  const [
    tipoPendente,
    setTipoPendente,
  ] = useState<TipoOcorrenciaAdmin | null>(null);

  const executando = useRef(false);

  function abrirCadastro() {
    if (salvando || executando.current) {
      return;
    }

    setTipoPendente(null);
    setEditandoId(null);
    setNome("");
    setErro(null);
    setFormularioAberto(true);
  }

  function abrirEdicao(
    tipo: TipoOcorrenciaAdmin
  ) {
    if (salvando || executando.current) {
      return;
    }

    setTipoPendente(null);
    setEditandoId(tipo.id);
    setNome(tipo.nome);
    setErro(null);
    setFormularioAberto(true);
  }

  function fecharFormulario() {
    setFormularioAberto(false);
    setEditandoId(null);
    setNome("");
    setErro(null);
  }

  async function salvar() {
    if (salvando || executando.current) {
      return;
    }

    const nomeNormalizado = nome.trim();

    if (!nomeNormalizado) {
      setErro("Informe o nome do tipo.");
      return;
    }

    setErro(null);
    executando.current = true;

    try {
      const dados = {
        nome: nomeNormalizado,
      };

      const sucesso =
        editandoId !== null
          ? await onEditarTipo(
              editandoId,
              dados
            )
          : await onCriarTipo(dados);

      if (sucesso) {
        fecharFormulario();
      }
    } finally {
      executando.current = false;
    }
  }

  async function confirmarDesativacao() {
    if (
      !tipoPendente ||
      salvando ||
      executando.current
    ) {
      return;
    }

    executando.current = true;

    try {
      const sucesso =
        await onDesativarTipo(
          tipoPendente.id
        );

      if (sucesso) {
        setTipoPendente(null);
      }
    } finally {
      executando.current = false;
    }
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>
        Tipos de ocorrências
      </Text>

      <Text style={estilos.descricao}>
        Gerencie os tipos disponíveis para
        o registro de ocorrências.
      </Text>

      <Pressable
        testID="novo-tipo"
        accessibilityRole="button"
        disabled={salvando}
        onPress={abrirCadastro}
        style={[
          estilos.botao,
          estilos.primario,
          salvando && estilos.desabilitado,
        ]}
      >
        <Text style={estilos.textoPrimario}>
          + Novo tipo
        </Text>
      </Pressable>

      {formularioAberto && (
        <View style={estilos.formulario}>
          <Text style={estilos.titulo}>
            {editandoId !== null
              ? "Editar tipo"
              : "Cadastrar tipo"}
          </Text>

          <Text style={estilos.rotulo}>
            Nome do tipo
          </Text>

          <TextInput
            testID="nome-tipo"
            accessibilityLabel="Nome do tipo"
            value={nome}
            onChangeText={valor => {
              setNome(valor);
              setErro(null);
            }}
            placeholder="Ex.: Infraestrutura"
            placeholderTextColor={
              cores.textoSecundario
            }
            editable={!salvando}
            style={estilos.campo}
          />

          {erro && (
            <Text
              accessibilityRole="alert"
              style={estilos.erro}
            >
              {erro}
            </Text>
          )}

          <View style={estilos.acoes}>
            <Pressable
              accessibilityRole="button"
              disabled={salvando}
              onPress={fecharFormulario}
              style={[
                estilos.botao,
                estilos.botaoFlex,
                estilos.secundario,
              ]}
            >
              <Text style={estilos.textoSecundario}>
                Cancelar
              </Text>
            </Pressable>

            <Pressable
              testID="salvar-tipo"
              accessibilityRole="button"
              disabled={salvando}
              onPress={() => {
                void salvar();
              }}
              style={[
                estilos.botao,
                estilos.botaoFlex,
                estilos.primario,
                salvando &&
                  estilos.desabilitado,
              ]}
            >
              <Text style={estilos.textoPrimario}>
                {salvando
                  ? "Salvando..."
                  : "Salvar"}
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {tipos.length === 0 && (
        <Text style={estilos.vazio}>
          Nenhum tipo cadastrado.
        </Text>
      )}

      {tipos.map(tipo => (
        <View
          key={tipo.id}
          style={estilos.card}
        >
          <Text style={estilos.nome}>
            {tipo.nome}
          </Text>

          <Text
            testID={`situacao-${tipo.id}`}
            style={
              tipo.ativo
                ? estilos.ativo
                : estilos.inativo
            }
          >
            {tipo.ativo
              ? "Ativo"
              : "Inativo"}
          </Text>

          {tipo.ativo && (
            <View style={estilos.acoes}>
              <Pressable
                testID={`editar-${tipo.id}`}
                accessibilityRole="button"
                disabled={salvando}
                onPress={() =>
                  abrirEdicao(tipo)
                }
                style={[
                  estilos.botao,
                  estilos.botaoFlex,
                  estilos.secundario,
                ]}
              >
                <Text style={estilos.textoSecundario}>
                  Editar
                </Text>
              </Pressable>

              <Pressable
                testID={`desativar-${tipo.id}`}
                accessibilityRole="button"
                disabled={salvando}
                onPress={() => {
                  if (executando.current) {
                    return;
                  }

                  fecharFormulario();
                  setTipoPendente(tipo);
                }}
                style={[
                  estilos.botao,
                  estilos.botaoFlex,
                  estilos.perigo,
                ]}
              >
                <Text style={estilos.textoPerigo}>
                  Desativar
                </Text>
              </Pressable>
            </View>
          )}

          {tipoPendente?.id === tipo.id && (
            <View style={estilos.confirmacao}>
              <Text style={estilos.nome}>
                Confirmar desativação
              </Text>

              <Text style={estilos.descricao}>
                Este tipo não estará mais disponível
                para novos registros. As ocorrências
                existentes serão preservadas.
              </Text>

              <View style={estilos.acoes}>
                <Pressable
                  testID="cancelar-desativacao"
                  accessibilityRole="button"
                  disabled={salvando}
                  onPress={() =>
                    setTipoPendente(null)
                  }
                  style={[
                    estilos.botao,
                    estilos.botaoFlex,
                    estilos.secundario,
                  ]}
                >
                  <Text style={estilos.textoSecundario}>
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  testID="confirmar-desativacao"
                  accessibilityRole="button"
                  disabled={salvando}
                  onPress={() => {
                    void confirmarDesativacao();
                  }}
                  style={[
                    estilos.botao,
                    estilos.botaoFlex,
                    estilos.confirmarPerigo,
                  ]}
                >
                  <Text style={estilos.textoPrimario}>
                    Confirmar
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}
