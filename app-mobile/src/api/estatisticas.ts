import {
  ErroRequisicaoAutenticada,
  requisitarAutenticado,
} from "./requisitarAutenticado";

export type PeriodoEstatisticas = "semana" | "mes" | "ano";

export type PontoEvolucao = {
  data: string;
  total: number;
};

export type EstatisticaRegiao = {
  regiaoId: string;
  nome: string;
  total: number;
};

type RespostaEstatisticasVazia = {
  vazio: true;
  mensagem: string;
  porRegiao: [];
  evolucao: [];
};

type RespostaEstatisticasCompleta = {
  vazio: false;
  regiao: { id: string; nome: string };
  periodo: PeriodoEstatisticas;
  porRegiao: EstatisticaRegiao[];
  evolucao: PontoEvolucao[];
};

export type RespostaEstatisticas =
  | RespostaEstatisticasVazia
  | RespostaEstatisticasCompleta;

type ParametrosConsulta = {
  periodo: PeriodoEstatisticas;
  regiaoId?: string;
  token?: string | null;
};

export class NaoAutenticadoError extends Error {
  constructor() {
    super("Usuário não autenticado");
    this.name = "NaoAutenticadoError";
  }
}

export class ErroTecnicoError extends Error {
  constructor() {
    super("Não foi possível carregar as estatísticas.");
    this.name = "ErroTecnicoError";
  }
}

export async function consultarEstatisticas({
  periodo,
  regiaoId,
  token = null,
}: ParametrosConsulta): Promise<RespostaEstatisticas> {
  const parametros = [`periodo=${encodeURIComponent(periodo)}`];
  if (regiaoId) {
    parametros.push(`regiaoId=${encodeURIComponent(regiaoId)}`);
  }

  try {
    return await requisitarAutenticado<RespostaEstatisticas>(
      `/estatisticas?${parametros.join("&")}`,
      token,
    );
  } catch (error) {
    if (
      error instanceof ErroRequisicaoAutenticada &&
      error.status === 401
    ) {
      throw new NaoAutenticadoError();
    }
    throw new ErroTecnicoError();
  }
}
