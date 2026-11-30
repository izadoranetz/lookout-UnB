type PeriodoEstatisticas = "semana" | "mes" | "ano";

type PontoEvolucao = {
  data: string;
  total: number;
};

type EstatisticaRegiao = {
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

const dataAtual = new Date(Date.UTC(2026, 10, 29));
const totalRegiaoSelecionada = 24;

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

function criarPorRegiao(): EstatisticaRegiao[] {
  return [
    { regiaoId: "darcy-ribeiro", nome: "Campus Darcy Ribeiro", total: 24 },
    { regiaoId: "gama", nome: "Campus Gama", total: 11 },
    { regiaoId: "planaltina", nome: "Campus Planaltina", total: 7 },
    { regiaoId: "ceilandia", nome: "Campus Ceilândia", total: 6 },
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
    porRegiao: criarPorRegiao(),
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
