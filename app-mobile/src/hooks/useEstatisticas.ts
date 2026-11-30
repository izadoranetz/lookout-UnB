import { useEffect, useState } from "react";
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
};

const DADOS_PREVIEW: Record<PeriodoEstatisticas, DadosEstatisticas> = {
  semana: estatisticasSemana,
  mes: estatisticasMes,
  ano: estatisticasAno,
};

export default function useEstatisticas({
  periodo,
  previaAtiva,
}: UseEstatisticasParametros) {
  const [estado, setEstado] = useState<EstadoEstatisticas>({
    tipo: "carregando",
  });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let montado = true;

    setEstado({ tipo: "carregando" });

    if (previaAtiva) {
      setEstado({ tipo: "ok", dados: DADOS_PREVIEW[periodo] });
      return () => {
        montado = false;
      };
    }

    consultarEstatisticas({ periodo })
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
  }, [periodo, previaAtiva, tentativa]);

  function tentarNovamente() {
    setTentativa((valorAtual) => valorAtual + 1);
  }

  return { estado, tentarNovamente };
}
