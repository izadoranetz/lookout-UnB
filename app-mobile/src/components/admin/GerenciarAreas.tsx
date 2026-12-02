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
  AreaAdmin,
  DadosAreaAdmin,
} from "../../api/configuracoesAdmin";

import {
  cores,
  estilos,
} from "./estilosConfiguracoes";

export type GerenciarAreasProps = Pick<
  EstadoConfiguracoesAdmin,
  | "areas"
  | "salvando"
  | "onCriarArea"
  | "onEditarArea"
  | "onRemoverArea"
>;

function converterNumero(
  valor: string
): number {
  const normalizado =
    valor.trim().replace(",", ".");

  if (
    !/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/
      .test(normalizado)
  ) {
    return NaN;
  }

  return Number(normalizado);
}

export default function GerenciarAreas({
  areas,
  salvando,
  onCriarArea,
  onEditarArea,
  onRemoverArea,
}: GerenciarAreasProps) {
  const [
    formularioAberto,
    setFormularioAberto,
  ] = useState(false);

  const [editandoId, setEditandoId] =
    useState<string | null>(null);

  const [nome, setNome] =
    useState("");

  const [latitude, setLatitude] =
    useState("");

  const [longitude, setLongitude] =
    useState("");

  const [raio, setRaio] =
    useState("");

  const [erro, setErro] =
    useState<string | null>(null);

  const [
    areaPendente,
    setAreaPendente,
  ] = useState<AreaAdmin | null>(null);

  const executando = useRef(false);

  function abrirCadastro() {
    if (salvando || executando.current) {
      return;
    }

    setAreaPendente(null);
    setEditandoId(null);
    setNome("");
    setLatitude("");
    setLongitude("");
    setRaio("");
    setErro(null);
    setFormularioAberto(true);
  }

  function abrirEdicao(area: AreaAdmin) {
    if (salvando || executando.current) {
      return;
    }

    setAreaPendente(null);
    setEditandoId(area.id);
    setNome(area.nome);

    setLatitude(
      String(area.latitude)
    );

    setLongitude(
      String(area.longitude)
    );

    setRaio(
      String(area.raioMetros)
    );

    setErro(null);
    setFormularioAberto(true);
  }

  function fecharFormulario() {
    setFormularioAberto(false);
    setEditandoId(null);
    setNome("");
    setLatitude("");
    setLongitude("");
    setRaio("");
    setErro(null);
  }

  async function salvar() {
    if (salvando || executando.current) {
      return;
    }

    const nomeNormalizado = nome.trim();

    const latitudeNumerica =
      converterNumero(latitude);

    const longitudeNumerica =
      converterNumero(longitude);

    const raioNumerico =
      converterNumero(raio);

    if (!nomeNormalizado) {
      setErro("Informe o nome da área.");
      return;
    }

    if (
      !Number.isFinite(latitudeNumerica) ||
      latitudeNumerica < -90 ||
      latitudeNumerica > 90
    ) {
      setErro("Informe uma latitude válida.");
      return;
    }

    if (
      !Number.isFinite(longitudeNumerica) ||
      longitudeNumerica < -180 ||
      longitudeNumerica > 180
    ) {
      setErro("Informe uma longitude válida.");
      return;
    }

    if (
      !Number.isFinite(raioNumerico) ||
      raioNumerico <= 0
    ) {
      setErro(
        "Informe um raio maior que zero."
      );

      return;
    }

    const dados: DadosAreaAdmin = {
      nome: nomeNormalizado,
      latitude: latitudeNumerica,
      longitude: longitudeNumerica,
      raioMetros: raioNumerico,
    };

    setErro(null);
    executando.current = true;

    try {
      const sucesso =
        editandoId !== null
          ? await onEditarArea(
              editandoId,
              dados
            )
          : await onCriarArea(dados);

      if (sucesso) {
        fecharFormulario();
      }
    } finally {
      executando.current = false;
    }
  }

  async function confirmarRemocao() {
    if (
      !areaPendente ||
      salvando ||
      executando.current
    ) {
      return;
    }

    executando.current = true;

    try {
      const sucesso =
        await onRemoverArea(
          areaPendente.id
        );

      if (sucesso) {
        setAreaPendente(null);
      }
    } finally {
      executando.current = false;
    }
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>
        Áreas de atuação
      </Text>

      <Text style={estilos.descricao}>
        Gerencie as regiões disponíveis para
        o registro de ocorrências.
      </Text>

      <Pressable
        testID="nova-area"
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
          + Nova área
        </Text>
      </Pressable>

      {formularioAberto && (
        <View style={estilos.formulario}>
          <Text style={estilos.titulo}>
            {editandoId !== null
              ? "Editar área"
              : "Cadastrar área"}
          </Text>

          <Text style={estilos.rotulo}>
            Nome da área
          </Text>

          <TextInput
            testID="nome-area"
            accessibilityLabel="Nome da área"
            value={nome}
            onChangeText={valor => {
              setNome(valor);
              setErro(null);
            }}
            placeholder="Ex.: Campus Gama"
            placeholderTextColor={
              cores.textoSecundario
            }
            editable={!salvando}
            style={estilos.campo}
          />

          <Text style={estilos.rotulo}>
            Latitude
          </Text>

          <TextInput
            testID="latitude-area"
            accessibilityLabel="Latitude"
            value={latitude}
            onChangeText={valor => {
              setLatitude(valor);
              setErro(null);
            }}
            keyboardType="numbers-and-punctuation"
            placeholder="Ex.: -15,989"
            placeholderTextColor={
              cores.textoSecundario
            }
            editable={!salvando}
            style={estilos.campo}
          />

          <Text style={estilos.rotulo}>
            Longitude
          </Text>

          <TextInput
            testID="longitude-area"
            accessibilityLabel="Longitude"
            value={longitude}
            onChangeText={valor => {
              setLongitude(valor);
              setErro(null);
            }}
            keyboardType="numbers-and-punctuation"
            placeholder="Ex.: -48,045"
            placeholderTextColor={
              cores.textoSecundario
            }
            editable={!salvando}
            style={estilos.campo}
          />

          <Text style={estilos.rotulo}>
            Raio em metros
          </Text>

          <TextInput
            testID="raio-area"
            accessibilityLabel="Raio em metros"
            value={raio}
            onChangeText={valor => {
              setRaio(valor);
              setErro(null);
            }}
            keyboardType="decimal-pad"
            placeholder="Ex.: 500"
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
              testID="salvar-area"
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

      {areas.length === 0 && (
        <Text style={estilos.vazio}>
          Nenhuma área cadastrada.
        </Text>
      )}

      {areas.map(area => (
        <View
          key={area.id}
          style={estilos.card}
        >
          <Text style={estilos.nome}>
            {area.nome}
          </Text>

          <Text
            testID={`situacao-${area.id}`}
            style={
              area.ativo
                ? estilos.ativo
                : estilos.inativo
            }
          >
            {area.ativo
              ? "Ativa"
              : "Inativa"}
          </Text>

          <Text style={estilos.descricao}>
            Latitude: {area.latitude}
          </Text>

          <Text style={estilos.descricao}>
            Longitude: {area.longitude}
          </Text>

          <Text style={estilos.descricao}>
            Raio: {area.raioMetros} m
          </Text>

          {area.ativo && (
            <View style={estilos.acoes}>
              <Pressable
                testID={`editar-${area.id}`}
                accessibilityRole="button"
                disabled={salvando}
                onPress={() =>
                  abrirEdicao(area)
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
                testID={`remover-${area.id}`}
                accessibilityRole="button"
                disabled={salvando}
                onPress={() => {
                  if (executando.current) {
                    return;
                  }

                  fecharFormulario();
                  setAreaPendente(area);
                }}
                style={[
                  estilos.botao,
                  estilos.botaoFlex,
                  estilos.perigo,
                ]}
              >
                <Text style={estilos.textoPerigo}>
                  Remover
                </Text>
              </Pressable>
            </View>
          )}

          {areaPendente?.id === area.id && (
            <View style={estilos.confirmacao}>
              <Text style={estilos.nome}>
                Confirmar remoção
              </Text>

              <Text style={estilos.descricao}>
                Esta área deixará de ser considerada
                válida para novos registros de
                ocorrências.
              </Text>

              <View style={estilos.acoes}>
                <Pressable
                  testID="cancelar-remocao"
                  accessibilityRole="button"
                  disabled={salvando}
                  onPress={() =>
                    setAreaPendente(null)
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
                  testID="confirmar-remocao"
                  accessibilityRole="button"
                  disabled={salvando}
                  onPress={() => {
                    void confirmarRemocao();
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
