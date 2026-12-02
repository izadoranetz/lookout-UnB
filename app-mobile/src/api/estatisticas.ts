import { obterUrlApi } from "./url";
import { tokenAtual, invalidarSessao } from "./sessaoRuntime";
import { fetchComPrazo } from "./http";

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
}: ParametrosConsulta): Promise<RespostaEstatisticas> {
  const parametros = [`periodo=${encodeURIComponent(periodo)}`];
  if (regiaoId) {
    parametros.push(`regiaoId=${encodeURIComponent(regiaoId)}`);
  }

  const token = tokenAtual();
  let response: Response;
  try {
    const url = `${obterUrlApi()}/estatisticas?${parametros.join("&")}`;
    response = token ? await fetchComPrazo(url, { headers: { Authorization: `Bearer ${token}` } }) : await fetch(url);
  } catch {
    throw new ErroTecnicoError();
  }

  if (response.status === 401) {
    invalidarSessao(token);
    throw new NaoAutenticadoError();
  }
  if (!response.ok) {
    throw new ErroTecnicoError();
  }

  return response.json();
}
