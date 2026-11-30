
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  listarTiposAdmin,
  criarTipoAdmin,
  editarTipoAdmin,
  desativarTipoAdmin,
  listarAreasAdmin,
  criarAreaAdmin,
  editarAreaAdmin,
  removerAreaAdmin,
} from "../../api/configuracoesAdmin";

import type {
  TipoOcorrenciaAdmin,
  AreaAdmin,
  DadosTipoAdmin,
  DadosAreaAdmin,
} from "../../api/configuracoesAdmin";

export interface EstadoConfiguracoesAdmin {
  tipos: TipoOcorrenciaAdmin[];
  areas: AreaAdmin[];

  carregando: boolean;
  salvando: boolean;

  erro: string | null;
  erroOperacao: string | null;

  onRecarregar: () => void;

  onCriarTipo: (
    dados: DadosTipoAdmin
  ) => Promise<boolean>;

  onEditarTipo: (
    id: string,
    dados: DadosTipoAdmin
  ) => Promise<boolean>;

  onDesativarTipo: (
    id: string
  ) => Promise<boolean>;

  onCriarArea: (
    dados: DadosAreaAdmin
  ) => Promise<boolean>;

  onEditarArea: (
    id: string,
    dados: DadosAreaAdmin
  ) => Promise<boolean>;

  onRemoverArea: (
    id: string
  ) => Promise<boolean>;
}

function obterMensagemErro(
  erro: unknown,
  mensagemPadrao: string
): string {
  return erro instanceof Error
    ? erro.message
    : mensagemPadrao;
}

function atualizarRegistro<
  T extends { id: string }
>(
  registros: T[],
  registro: T
): T[] {
  const existe = registros.some(
    item => item.id === registro.id
  );

  if (!existe) {
    return [...registros, registro];
  }

  return registros.map(item =>
    item.id === registro.id
      ? registro
      : item
  );
}

export function useConfiguracoesAdmin(
  token: string
): EstadoConfiguracoesAdmin {
  const [tipos, setTipos] =
    useState<TipoOcorrenciaAdmin[]>([]);

  const [areas, setAreas] =
    useState<AreaAdmin[]>([]);

  const [carregando, setCarregando] =
    useState(true);

  const [salvando, setSalvando] =
    useState(false);

  const [erro, setErro] =
    useState<string | null>(null);

  const [erroOperacao, setErroOperacao] =
    useState<string | null>(null);

  const [versao, setVersao] =
    useState(0);

  const operacaoAtual =
    useRef<symbol | null>(null);

  const consultaEmAndamento =
    useRef(true);

  // Limpa os dados quando a sessão muda.
  useEffect(() => {
    setTipos([]);
    setAreas([]);
    setSalvando(false);
    setErroOperacao(null);

    return () => {
      operacaoAtual.current = null;
    };
  }, [token]);

  // Carrega os tipos e as áreas.
  useEffect(() => {
    let ativo = true;

    async function carregarConfiguracoes() {
      consultaEmAndamento.current = true;

      setCarregando(true);
      setErro(null);

      try {
        const [
          tiposRecebidos,
          areasRecebidas,
        ] = await Promise.all([
          listarTiposAdmin(token),
          listarAreasAdmin(token),
        ]);

        if (ativo) {
          setTipos(tiposRecebidos);
          setAreas(areasRecebidas);
        }
      } catch (erroCapturado) {
        if (ativo) {
          setErro(
            obterMensagemErro(
              erroCapturado,
              "Erro ao carregar configurações."
            )
          );
        }
      } finally {
        if (ativo) {
          consultaEmAndamento.current = false;
          setCarregando(false);
        }
      }
    }

    void carregarConfiguracoes();

    return () => {
      ativo = false;
    };
  }, [token, versao]);

  const onRecarregar = useCallback(() => {
    if (
      operacaoAtual.current !== null ||
      consultaEmAndamento.current
    ) {
      return;
    }

    consultaEmAndamento.current = true;

    setCarregando(true);
    setVersao(anterior => anterior + 1);
  }, []);

  // Executa operações de cadastro,
  // edição, desativação e remoção.
  async function executarOperacao<T>(
    requisicao: () => Promise<T>,
    atualizarEstado: (registro: T) => void
  ): Promise<boolean> {
    if (
      operacaoAtual.current !== null ||
      consultaEmAndamento.current
    ) {
      return false;
    }

    const operacao = Symbol();

    operacaoAtual.current = operacao;

    setSalvando(true);
    setErroOperacao(null);

    try {
      const registro =
        await requisicao();

      if (
        operacaoAtual.current !== operacao
      ) {
        return false;
      }

      atualizarEstado(registro);

      return true;
    } catch (erroCapturado) {
      if (
        operacaoAtual.current === operacao
      ) {
        setErroOperacao(
          obterMensagemErro(
            erroCapturado,
            "Não foi possível realizar a operação."
          )
        );
      }

      return false;
    } finally {
      if (
        operacaoAtual.current === operacao
      ) {
        operacaoAtual.current = null;

        setSalvando(false);
      }
    }
  }

  // Atualiza um tipo retornado pelo servidor.
  function atualizarTipo(
    tipo: TipoOcorrenciaAdmin
  ) {
    setTipos(anteriores =>
      atualizarRegistro(
        anteriores,
        tipo
      )
    );
  }

  // Atualiza uma área retornada pelo servidor.
  function atualizarArea(
    area: AreaAdmin
  ) {
    setAreas(anteriores =>
      atualizarRegistro(
        anteriores,
        area
      )
    );
  }

  // Gerenciamento dos tipos.

  function onCriarTipo(
    dados: DadosTipoAdmin
  ): Promise<boolean> {
    return executarOperacao(
      () => criarTipoAdmin(token, dados),
      atualizarTipo
    );
  }

  function onEditarTipo(
    id: string,
    dados: DadosTipoAdmin
  ): Promise<boolean> {
    return executarOperacao(
      () => editarTipoAdmin(
        token,
        id,
        dados
      ),
      atualizarTipo
    );
  }

  function onDesativarTipo(
    id: string
  ): Promise<boolean> {
    return executarOperacao(
      () => desativarTipoAdmin(token, id),
      atualizarTipo
    );
  }

  // Gerenciamento das áreas.

  function onCriarArea(
    dados: DadosAreaAdmin
  ): Promise<boolean> {
    return executarOperacao(
      () => criarAreaAdmin(token, dados),
      atualizarArea
    );
  }

  function onEditarArea(
    id: string,
    dados: DadosAreaAdmin
  ): Promise<boolean> {
    return executarOperacao(
      () => editarAreaAdmin(
        token,
        id,
        dados
      ),
      atualizarArea
    );
  }

  function onRemoverArea(
    id: string
  ): Promise<boolean> {
    return executarOperacao(
      () => removerAreaAdmin(token, id),
      atualizarArea
    );
  }

  return {
    tipos,
    areas,

    carregando,
    salvando,

    erro,
    erroOperacao,

    onRecarregar,

    onCriarTipo,
    onEditarTipo,
    onDesativarTipo,

    onCriarArea,
    onEditarArea,
    onRemoverArea,
  };
}
