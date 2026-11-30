import type {
  EstatisticaRegiao,
  PeriodoEstatisticas,
  PontoEvolucao,
  RespostaEstatisticas,
} from "../src/api/estatisticas";

type RespostaEstatisticasCompleta = Extract<
  RespostaEstatisticas,
  { vazio: false }
>;
type RespostaEstatisticasVazia = Extract<
  RespostaEstatisticas,
  { vazio: true }
>;

const dataAtual = new Date(Date.UTC(2026, 10, 29));
const totalRegiaoSelecionada = 24;
const totaisPorRegiao: Record<
  PeriodoEstatisticas,
  [number, number, number, number]
> = {
  semana: [5, 3, 2, 1],
  mes: [24, 11, 7, 6],
  ano: [80, 40, 20, 10],
};

function gerarEvolucao(periodo: PeriodoEstatisticas): PontoEvolucao[] {
  const quantidade =
    periodo === "semana" ? 7 : periodo === "mes" ? 30 : 12;
  const totalBase = Math.floor(totalRegiaoSelecionada / quantidade);
  const restante = totalRegiaoSelecionada % quantidade;

  return Array.from({ length: quantidade }, (_, indice) => {
    const deslocamento = quantidade - indice - 1;
    const data =
      periodo === "ano"
        ? new Date(
            Date.UTC(
              dataAtual.getUTCFullYear(),
              dataAtual.getUTCMonth() - deslocamento,
              1,
            ),
          )
        : new Date(
            Date.UTC(
              dataAtual.getUTCFullYear(),
              dataAtual.getUTCMonth(),
              dataAtual.getUTCDate() - deslocamento,
            ),
          );

    return {
      data: data.toISOString().slice(0, periodo === "ano" ? 7 : 10),
      total: totalBase + (indice < restante ? 1 : 0),
    };
  });
}

function criarPorRegiao(periodo: PeriodoEstatisticas): EstatisticaRegiao[] {
  const totais = totaisPorRegiao[periodo];

  return [
    {
      regiaoId: "darcy-ribeiro",
      nome: "Campus Darcy Ribeiro",
      total: totais[0],
    },
    { regiaoId: "gama", nome: "Campus Gama", total: totais[1] },
    { regiaoId: "planaltina", nome: "Campus Planaltina", total: totais[2] },
    { regiaoId: "ceilandia", nome: "Campus Ceilândia", total: totais[3] },
  ];
}

function criarRespostaCompleta(
  periodo: PeriodoEstatisticas,
): RespostaEstatisticasCompleta {
  return {
    vazio: false,
    regiao: {
      id: "darcy-ribeiro",
      nome: "Campus Darcy Ribeiro",
    },
    periodo,
    porRegiao: criarPorRegiao(periodo),
    evolucao: gerarEvolucao(periodo),
  };
}

export const estatisticasVazias: RespostaEstatisticasVazia = {
  vazio: true,
  mensagem: "Não há ocorrências no período.",
  porRegiao: [],
  evolucao: [],
};

export const estatisticasSemana = criarRespostaCompleta("semana");
export const estatisticasMes = criarRespostaCompleta("mes");
export const estatisticasAno = criarRespostaCompleta("ano");
