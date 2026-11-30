import { obterUrlApi } from "./url";

type ParametrosConsulta = {
  periodo: "semana" | "mes" | "ano";
  regiaoId?: string;
};

export async function consultarEstatisticas({
  periodo,
  regiaoId,
}: ParametrosConsulta): Promise<Response> {
  const parametros = [`periodo=${encodeURIComponent(periodo)}`];
  if (regiaoId) {
    parametros.push(`regiaoId=${encodeURIComponent(regiaoId)}`);
  }

  return fetch(
    `${obterUrlApi()}/estatisticas?${parametros.join("&")}`,
  );
}
