import type { PeriodoEstatisticas } from "../../api/estatisticas";

const MESES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

export function formatarDataEvolucao(
  data: string,
  periodo: PeriodoEstatisticas,
) {
  if (periodo === "ano") {
    const mes = Number(data.slice(5, 7));
    return MESES[mes - 1] ?? data;
  }

  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}
