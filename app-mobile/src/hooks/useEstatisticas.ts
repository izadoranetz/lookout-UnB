import { useEffect, useState } from "react";
import { useTokenSessao } from "../contexts/SessaoContext";
import {
  consultarEstatisticas,
  ErroTecnicoError,
  NaoAutenticadoError,
} from "../api/estatisticas";
import type {
  PeriodoEstatisticas,
  RespostaEstatisticas,
} from "../api/estatisticas";
import {
  estatisticasAno,
  estatisticasMes,
  estatisticasSemana,
} from "../../test-support/estatisticas";

type DadosEstatisticas = Extract<RespostaEstatisticas, { vazio: false }>;

export type EstadoEstatisticas =
  | { tipo: "carregando" }
  | { tipo: "nao-autenticado" }
  | { tipo: "erro"; mensagem: string }
  | { tipo: "vazio"; mensagem: string }
  | { tipo: "ok"; dados: DadosEstatisticas };

type UseEstatisticasParametros = {
  periodo: PeriodoEstatisticas;
  previaAtiva: boolean;
  regiaoId?: string;
};

const DADOS_PREVIEW: Record<PeriodoEstatisticas, DadosEstatisticas> = {
  semana: estatisticasSemana,
  mes: estatisticasMes,
  ano: estatisticasAno,
};

function gerarDadosPrevia(
  periodo: PeriodoEstatisticas,
  regiaoId?: string,
): DadosEstatisticas | null {
  const dados = DADOS_PREVIEW[periodo];
  if (regiaoId === undefined) {
    return dados;
  }

  const regiao = dados.porRegiao.find(
    (item) => item.regiaoId === regiaoId,
  );
  if (regiao === undefined) {
    return null;
  }

  const totalPorPonto = Math.floor(regiao.total / dados.evolucao.length);
  const pontosRestantes = regiao.total % dados.evolucao.length;
  const primeiroPontoRestante = dados.evolucao.length - pontosRestantes;

  return {
    ...dados,
    regiao: { id: regiao.regiaoId, nome: regiao.nome },
    evolucao: dados.evolucao.map((ponto, indice) => ({
      ...ponto,
      total:
        totalPorPonto + (indice >= primeiroPontoRestante ? 1 : 0),
    })),
  };
}

export default function useEstatisticas({
  periodo,
  previaAtiva,
  regiaoId,
}: UseEstatisticasParametros) {
  const token = useTokenSessao();
  const [estado, setEstado] = useState<EstadoEstatisticas>({
    tipo: "carregando",
  });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let montado = true;

    setEstado({ tipo: "carregando" });

    if (previaAtiva) {
      const dados = gerarDadosPrevia(periodo, regiaoId);
      if (dados === null) {
        setEstado({
          tipo: "erro",
          mensagem: "Não foi possível carregar as estatísticas.",
        });
      } else {
        setEstado({ tipo: "ok", dados });
      }
      return () => {
        montado = false;
      };
    }

    consultarEstatisticas({ periodo, regiaoId, token })
      .then((resposta) => {
        if (montado) {
          if (resposta.vazio) {
            setEstado({ tipo: "vazio", mensagem: resposta.mensagem });
          } else {
            setEstado({ tipo: "ok", dados: resposta });
          }
        }
      })
      .catch((erro: unknown) => {
        if (montado) {
          if (erro instanceof NaoAutenticadoError) {
            setEstado({ tipo: "nao-autenticado" });
            return;
          }

          if (erro instanceof ErroTecnicoError) {
            setEstado({ tipo: "erro", mensagem: erro.message });
          } else {
            console.error(erro);
            setEstado({
              tipo: "erro",
              mensagem: "Não foi possível carregar as estatísticas.",
            });
          }
        }
      });

    return () => {
      montado = false;
    };
  }, [periodo, previaAtiva, regiaoId, tentativa, token]);

  function tentarNovamente() {
    setTentativa((valorAtual) => valorAtual + 1);
  }

  return { estado, tentarNovamente };
}
