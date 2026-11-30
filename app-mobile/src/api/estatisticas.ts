import { obterUrlApi } from "./url";

type ParametrosConsulta = {
  periodo: "semana" | "mes" | "ano";
  regiaoId?: string;
};

export class NaoAutenticadoError extends Error {
  constructor() {
    super("Usuário não autenticado");
    this.name = "NaoAutenticadoError";
  }
}

export async function consultarEstatisticas({
  periodo,
  regiaoId,
}: ParametrosConsulta): Promise<Response> {
  const parametros = [`periodo=${encodeURIComponent(periodo)}`];
  if (regiaoId) {
    parametros.push(`regiaoId=${encodeURIComponent(regiaoId)}`);
  }

  const response = await fetch(
    `${obterUrlApi()}/estatisticas?${parametros.join("&")}`,
  );
  if (response.status === 401) {
    throw new NaoAutenticadoError();
  }

  return response;
}
