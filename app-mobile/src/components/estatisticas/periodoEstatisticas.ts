import type { PeriodoEstatisticas } from "../../api/estatisticas";

export const ROTULOS_PERIODO = ["Semana", "Mês", "Ano"] as const;
export type RotuloPeriodo = (typeof ROTULOS_PERIODO)[number];

export const PERIODOS_API: Record<RotuloPeriodo, PeriodoEstatisticas> = {
  Semana: "semana",
  Mês: "mes",
  Ano: "ano",
};

export function ehRotuloPeriodo(valor: string): valor is RotuloPeriodo {
  return ROTULOS_PERIODO.some((periodo) => periodo === valor);
}

export function obterPeriodoEstatisticas(
  valor?: string,
): PeriodoEstatisticas {
  if (valor === "semana" || valor === "ano") {
    return valor;
  }
  return "mes";
}

export function obterRotuloPeriodo(valor?: string): RotuloPeriodo {
  switch (obterPeriodoEstatisticas(valor)) {
    case "semana":
      return "Semana";
    case "ano":
      return "Ano";
    default:
      return "Mês";
  }
}
