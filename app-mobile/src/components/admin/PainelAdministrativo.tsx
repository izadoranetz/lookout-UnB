import React from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { cores, espaco, raio, alturas, tipografia, medidas } from "../../theme/admin";

export type StatusOcorrencia = "aberta" | "em_andamento" | "resolvido";
export type FiltroStatus = "todos" | StatusOcorrencia;

export interface OcorrenciaAdmin {
  id: string;
  tipo: string;
  descricao: string;
  status: StatusOcorrencia;
  statusAtualizadoEm?: string;
}

export interface ContagemStatus {
  aberta: number;
  em_andamento: number;
  resolvido: number;
}

export interface PainelAdministrativoProps {
  ocorrencias: OcorrenciaAdmin[];
  contagem: ContagemStatus;
  filtro: FiltroStatus;
  carregando?: boolean;
  erro?: string | null;
  onFiltrar: (filtro: FiltroStatus) => void;
  onAlterarStatus: (id: string, status: StatusOcorrencia) => void;
  onRecarregar: () => void;
  onDetalhar?: (id: string) => void;
}

const STATUS = ["aberta", "em_andamento", "resolvido"] as const;
const ROTULOS: Record<StatusOcorrencia, string> = {
  aberta: "Aberta", em_andamento: "Em andamento", resolvido: "Resolvida",
};
const STATUS_VISUAL = {
  aberta: cores.status.aberta,
  em_andamento: cores.status.emAndamento,
  resolvido: cores.status.resolvido,
};
const FILTROS: { valor: FiltroStatus; rotulo: string }[] = [
  { valor: "todos", rotulo: "Todas" },
  { valor: "aberta", rotulo: "Abertas" },
  { valor: "em_andamento", rotulo: "Em andamento" },
  { valor: "resolvido", rotulo: "Resolvidas" },
];

function proximosStatus(status: StatusOcorrencia): StatusOcorrencia[] {
  switch (status) {
    case "aberta": return ["em_andamento", "resolvido"];
    case "em_andamento": return ["resolvido"];
    default: return [];
  }
}

export default function PainelAdministrativo({
  ocorrencias, contagem, filtro, carregando = false, erro = null,
  onFiltrar, onAlterarStatus, onRecarregar, onDetalhar,
}: PainelAdministrativoProps) {
  const total = contagem.aberta + contagem.em_andamento + contagem.resolvido;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <View style={styles.cabecalho}>
        <Text style={styles.marca}>Lookout UnB</Text>
        <Text style={styles.titulo}>Painel administrativo</Text>
        <Text style={styles.subtitulo}>Acompanhamento de ocorrências</Text>
      </View>
      {carregando ? (
        <View style={styles.estado}>
          <ActivityIndicator testID="carregando-painel" size="large" color={cores.primaria} />
          <Text style={styles.textoSecundario}>Carregando ocorrências...</Text>
        </View>
      ) : erro ? (
        <View style={styles.estado}>
          <Text style={styles.textoErro}>{erro}</Text>
          <Pressable accessibilityRole="button" style={styles.botaoPrimario} onPress={onRecarregar}>
            <Text style={styles.textoBotaoPrimario}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.contadores}>
            {STATUS.map(status => (
              <View key={status} style={styles.contador}>
                <Text testID={`contador-${status}`} style={[styles.numeroContador, { color: STATUS_VISUAL[status].texto }]}>
                  {String(contagem[status])}
                </Text>
                <Text style={styles.rotuloContador}>{ROTULOS[status]}</Text>
              </View>
            ))}
          </View>
          <View style={styles.tituloSecao}>
            <Text style={styles.tituloLista}>Ocorrências</Text>
            <Text style={styles.textoSecundario}>{total} no total</Text>
          </View>
          <View style={styles.filtros}>
            {FILTROS.map(item => {
              const selecionado = filtro === item.valor;
              return (
                <Pressable key={item.valor} testID={`filtro-${item.valor}`} accessibilityRole="button"
                  accessibilityState={{ selected: selecionado }} onPress={() => onFiltrar(item.valor)}
                  style={[styles.filtro, selecionado && styles.filtroSelecionado]}>
                  <Text style={[styles.textoFiltro, selecionado && styles.textoFiltroSelecionado]}>{item.rotulo}</Text>
                </Pressable>
              );
            })}
          </View>
          {ocorrencias.length === 0 ? (
            <View style={styles.estado}>
              <Text style={styles.textoSecundario}>Nenhuma ocorrência encontrada.</Text>
            </View>
          ) : ocorrencias.map(ocorrencia => {
            const disponiveis = proximosStatus(ocorrencia.status);
            const visual = STATUS_VISUAL[ocorrencia.status];
            return (
              <View key={ocorrencia.id} style={styles.card}>
                <View style={styles.cardCabecalho}>
                  <Text style={styles.tipo}>{ocorrencia.tipo}</Text>
                  <View style={[styles.indicadorStatus, { backgroundColor: visual.fundo }]}>
                    <View style={[styles.ponto, { backgroundColor: visual.texto }]} />
                    <Text style={[styles.textoStatus, { color: visual.texto }]}>{ROTULOS[ocorrencia.status]}</Text>
                  </View>
                </View>
                <Text style={styles.descricao}>{ocorrencia.descricao}</Text>
                {ocorrencia.statusAtualizadoEm && (
                  <Text style={styles.data}>Atualizado em {new Date(ocorrencia.statusAtualizadoEm).toLocaleString("pt-BR")}</Text>
                )}
                {onDetalhar && <Pressable accessibilityRole="button" onPress={()=>onDetalhar(ocorrencia.id)}><Text style={{color:cores.primaria,fontWeight:"600"}}>Ver detalhes →</Text></Pressable>}
                {disponiveis.length > 0 && (
                  <View style={styles.acoes}>
                    {disponiveis.map(status => (
                      <Pressable key={status} testID={`status-${ocorrencia.id}-${status}`} accessibilityRole="button"
                        accessibilityLabel={`Alterar ocorrência ${ocorrencia.id} para ${ROTULOS[status]}`}
                        style={[styles.botaoStatus, status === "resolvido" ? styles.botaoResolver : styles.botaoAndamento]}
                        onPress={() => onAlterarStatus(ocorrencia.id, status)}>
                        <Text style={[styles.textoBotaoStatus, { color: status === "resolvido" ? cores.superficie : cores.primaria }]}>
                          {status === "resolvido" ? "Resolver" : "Em andamento"}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                )}
                {ocorrencia.status === "resolvido" && <Text style={styles.finalizada}>Ocorrência finalizada</Text>}
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, gap: espaco.lg },
  cabecalho: { backgroundColor: cores.primaria, borderRadius: raio.campo, padding: espaco.xl, gap: espaco.sm },
  marca: { ...tipografia.rotulo, color: cores.superficie },
  titulo: { ...tipografia.tituloTela, color: cores.superficie },
  subtitulo: { ...tipografia.secundario, color: cores.status.emAndamento.fundo },
  contadores: { flexDirection: "row", gap: espaco.sm },
  contador: { flex: 1, backgroundColor: cores.superficie, borderWidth: medidas.borda, borderColor: cores.borda, borderRadius: raio.campo, padding: espaco.md, gap: espaco.xs },
  numeroContador: { ...tipografia.destaque },
  rotuloContador: { ...tipografia.dica, color: cores.textoSecundario },
  tituloSecao: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: espaco.sm },
  tituloLista: { ...tipografia.tituloSecao, color: cores.texto },
  textoSecundario: { ...tipografia.secundario, color: cores.textoSecundario },
  filtros: { flexDirection: "row", flexWrap: "wrap", gap: espaco.sm },
  filtro: { paddingHorizontal: espaco.md, paddingVertical: espaco.sm, minHeight: alturas.alvoToque, justifyContent: "center", borderRadius: raio.pilula, borderWidth: medidas.borda, borderColor: cores.borda, backgroundColor: cores.superficie },
  filtroSelecionado: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  textoFiltro: { ...tipografia.rotulo, color: cores.textoSecundario },
  textoFiltroSelecionado: { color: cores.superficie },
  card: { backgroundColor: cores.superficie, borderRadius: raio.campo, borderWidth: medidas.borda, borderColor: cores.borda, padding: espaco.lg, gap: espaco.md },
  cardCabecalho: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: espaco.sm },
  tipo: { ...tipografia.rotulo, color: cores.textoSecundario },
  indicadorStatus: { minHeight: medidas.seloStatus, borderRadius: raio.selo, paddingHorizontal: espaco.sm, paddingVertical: espaco.xs, flexDirection: "row", alignItems: "center", gap: espaco.xs },
  ponto: { width: medidas.pontoStatus, height: medidas.pontoStatus, borderRadius: raio.pilula },
  textoStatus: { ...tipografia.dica },
  descricao: { ...tipografia.corpo, fontWeight: "600", color: cores.texto },
  data: { ...tipografia.secundario, color: cores.textoSecundario },
  acoes: { borderTopWidth: medidas.borda, borderTopColor: cores.borda, paddingTop: espaco.md, flexDirection: "row", flexWrap: "wrap", gap: espaco.sm },
  botaoStatus: { flex: 1, minHeight: alturas.controle, borderRadius: raio.campo, padding: espaco.md, alignItems: "center", justifyContent: "center" },
  botaoAndamento: { borderWidth: medidas.borda, borderColor: cores.primaria, backgroundColor: cores.superficie },
  botaoResolver: { backgroundColor: cores.verde },
  textoBotaoStatus: { ...tipografia.rotulo, textAlign: "center" },
  finalizada: { ...tipografia.dica, color: cores.verde },
  estado: { backgroundColor: cores.superficie, borderRadius: raio.campo, borderWidth: medidas.borda, borderColor: cores.borda, padding: espaco.xl, alignItems: "center", gap: espaco.lg },
  textoErro: { ...tipografia.secundario, color: cores.perigo, textAlign: "center" },
  botaoPrimario: { backgroundColor: cores.primaria, borderRadius: raio.campo, paddingHorizontal: espaco.xl, paddingVertical: espaco.md, minHeight: alturas.controle, justifyContent: "center" },
  textoBotaoPrimario: { ...tipografia.rotulo, color: cores.superficie },
});
