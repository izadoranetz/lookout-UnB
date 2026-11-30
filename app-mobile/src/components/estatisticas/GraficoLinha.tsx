import { StyleSheet, View } from "react-native";
import Svg, {
  Circle,
  Line,
  Path,
  Polyline,
  Text as SvgText,
} from "react-native-svg";
import type {
  PeriodoEstatisticas,
  PontoEvolucao,
} from "../../api/estatisticas";
import { cores } from "../../theme/tokens";

type GraficoLinhaProps = {
  pontos: PontoEvolucao[];
  periodo: PeriodoEstatisticas;
};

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

function formatarData(data: string, periodo: PeriodoEstatisticas) {
  if (periodo === "ano") {
    const mes = Number(data.slice(5, 7));
    return MESES[mes - 1] ?? data;
  }

  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}

export default function GraficoLinha({
  pontos,
  periodo,
}: GraficoLinhaProps) {
  if (pontos.length === 0) {
    return null;
  }

  const largura = 360;
  const altura = 240;
  const area = {
    esquerda: 16,
    direita: 336,
    topo: 22,
    base: 190,
  };
  const alturaGrafico = area.base - area.topo;
  const larguraGrafico = area.direita - area.esquerda;
  const totalMinimo = Math.min(...pontos.map((ponto) => ponto.total), 0);
  const totalMaximo = Math.max(...pontos.map((ponto) => ponto.total), 1);
  const amplitude = totalMaximo - totalMinimo;
  const coordenadas = pontos.map((ponto, indice) => ({
    x:
      pontos.length === 1
        ? (area.esquerda + area.direita) / 2
        : area.esquerda + (indice / (pontos.length - 1)) * larguraGrafico,
    y:
      area.topo +
      ((totalMaximo - ponto.total) / amplitude) * alturaGrafico,
  }));
  const primeiraCoordenada = coordenadas[0];
  const ultimaCoordenada = coordenadas[coordenadas.length - 1];
  const ultimoPonto = pontos[pontos.length - 1];
  const pontosLinha = coordenadas
    .map((ponto) => `${ponto.x},${ponto.y}`)
    .join(" ");
  const pontosArea = `M ${primeiraCoordenada.x} ${area.base} L ${coordenadas
    .map((ponto) => `${ponto.x} ${ponto.y}`)
    .join(" L ")} L ${ultimaCoordenada.x} ${area.base} Z`;
  const indicesRotulos = new Set([
    0,
    Math.floor((pontos.length - 1) / 2),
    pontos.length - 1,
  ]);
  const descricaoGrafico = [
    `Gráfico de linha. ${pontos.length} pontos de ${formatarData(pontos[0].data, periodo)}`,
    `a ${formatarData(ultimoPonto.data, periodo)}. Último ponto: ${ultimoPonto.total}.`,
  ].join(" ");

  return (
    <View style={estilos.container}>
      <Svg
        accessible
        accessibilityLabel={descricaoGrafico}
        testID="grafico-linha"
        width="100%"
        height={altura}
        viewBox={`0 0 ${largura} ${altura}`}
      >
        <Path
          d={pontosArea}
          fill={cores.localizacao}
          fillOpacity={0.16}
        />
        <Polyline
          points={pontosLinha}
          fill="none"
          stroke={cores.primaria}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Line
          x1={area.esquerda}
          y1={area.base}
          x2={area.direita}
          y2={area.base}
          stroke={cores.borda}
          strokeWidth={1}
        />
        {coordenadas.map((ponto, indice) => (
          <Circle
            key={pontos[indice].data}
            cx={ponto.x}
            cy={ponto.y}
            r={indice === pontos.length - 1 ? 4 : 2}
            fill={cores.primaria}
          />
        ))}
        {[...indicesRotulos].map((indice) => (
          <SvgText
            key={pontos[indice].data}
            x={coordenadas[indice].x}
            y={altura - 8}
            fontSize={12}
            fill={cores.textoSecundario}
            textAnchor={
              indice === 0
                ? "start"
                : indice === pontos.length - 1
                  ? "end"
                  : "middle"
            }
          >
            {formatarData(pontos[indice].data, periodo)}
          </SvgText>
        ))}
        <SvgText
          x={ultimaCoordenada.x - 6}
          y={
            ultimaCoordenada.y < area.topo + 20
              ? ultimaCoordenada.y + 18
              : ultimaCoordenada.y - 8
          }
          fontSize={14}
          fontWeight="600"
          fill={cores.primaria}
          textAnchor="end"
        >
          {ultimoPonto.total}
        </SvgText>
      </Svg>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    width: "100%",
  },
});
