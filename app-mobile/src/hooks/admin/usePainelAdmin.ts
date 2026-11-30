
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import {
  consultarPainelAdmin,
  atualizarStatusAdmin,
} from "../../api/admin";

import type {
  RespostaPainelAdmin,
} from "../../api/admin";

import type {
  ContagemStatus,
  OcorrenciaAdmin,
  FiltroStatus,
  StatusOcorrencia,
} from "../../components/admin/PainelAdministrativo";

export interface EstadoPainelAdmin {
  ocorrencias: OcorrenciaAdmin[];
  contagem: ContagemStatus;
  filtro: FiltroStatus;
  carregando: boolean;
  erro: string | null;
  erroAlteracao: string | null;
  alterandoId: string | null;

  onFiltrar: (filtro: FiltroStatus) => void;
  onRecarregar: () => void;

  onAlterarStatus: (
    id: string,
    status: StatusOcorrencia
  ) => Promise<void>;
}

const PAINEL_VAZIO: RespostaPainelAdmin = {
  ocorrencias: [],

  contagem: {
    aberta: 0,
    em_andamento: 0,
    resolvido: 0,
  },
};

function obterMensagemErro(
  erro: unknown,
  mensagemPadrao: string
): string {
  return erro instanceof Error
    ? erro.message
    : mensagemPadrao;
}

export function usePainelAdmin(
  token: string
): EstadoPainelAdmin {
  const [dados, setDados] =
    useState<RespostaPainelAdmin>(PAINEL_VAZIO);

  const [filtro, setFiltro] =
    useState<FiltroStatus>("todos");

  const [carregando, setCarregando] =
    useState(true);

  const [erro, setErro] =
    useState<string | null>(null);

  const [erroAlteracao, setErroAlteracao] =
    useState<string | null>(null);

  const [alterandoId, setAlterandoId] =
    useState<string | null>(null);

  const [versao, setVersao] =
    useState(0);

  const operacaoAtual =
    useRef<symbol | null>(null);

  useEffect(() => {
    setDados(PAINEL_VAZIO);
    setAlterandoId(null);
    setErroAlteracao(null);

    return () => {
      operacaoAtual.current = null;
    };
  }, [token]);

  useEffect(() => {
    let ativo = true;

    async function carregarPainel() {
      setCarregando(true);
      setErro(null);

      try {
        const resposta =
          await consultarPainelAdmin(
            token,
            filtro
          );

        if (ativo) {
          setDados(resposta);
        }
      } catch (erroCapturado) {
        if (ativo) {
          setDados(PAINEL_VAZIO);

          setErro(
            obterMensagemErro(
              erroCapturado,
              "Erro ao carregar ocorrências."
            )
          );
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    void carregarPainel();

    return () => {
      ativo = false;
    };
  }, [token, filtro, versao]);

  const onFiltrar = useCallback(
    (novoFiltro: FiltroStatus) => {
      setFiltro(novoFiltro);
    },
    []
  );

  const onRecarregar = useCallback(() => {
    setVersao(anterior => anterior + 1);
  }, []);

  const onAlterarStatus = useCallback(
    async (
      id: string,
      status: StatusOcorrencia
    ): Promise<void> => {
      if (operacaoAtual.current !== null) {
        return;
      }

      const operacao = Symbol();

      operacaoAtual.current = operacao;

      setAlterandoId(id);
      setErroAlteracao(null);

      try {
        await atualizarStatusAdmin(
          token,
          id,
          status
        );

        if (
          operacaoAtual.current === operacao
        ) {
          onRecarregar();
        }
      } catch (erroCapturado) {
        if (
          operacaoAtual.current === operacao
        ) {
          setErroAlteracao(
            obterMensagemErro(
              erroCapturado,
              "Erro ao alterar o status."
            )
          );
        }
      } finally {
        if (
          operacaoAtual.current === operacao
        ) {
          operacaoAtual.current = null;
          setAlterandoId(null);
        }
      }
    },
    [token, onRecarregar]
  );

  return {
    ocorrencias: dados.ocorrencias,
    contagem: dados.contagem,
    filtro,
    carregando,
    erro,
    erroAlteracao,
    alterandoId,
    onFiltrar,
    onRecarregar,
    onAlterarStatus,
  };
}
