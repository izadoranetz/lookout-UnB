import { Text } from '../Tipografia';
import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, Platform } from "react-native";
import { cores, espaco, raio, alturas, tipografia, medidas, layout, opacidade, acabamento } from "../../theme/admin";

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
  const {width}=useWindowDimensions();
  const amplo=Platform.OS==="web"&&width>=layout.desktop;
  const total = contagem.aberta + contagem.em_andamento + contagem.resolvido;

  return (
    <ScrollView style={styles.container} contentContainerStyle={[styles.conteudo, amplo&&styles.conteudoWeb]}>
      <View style={styles.cabecalho}>
        <View style={styles.kicker}><Ionicons name="shield-checkmark-outline" size={18} color={cores.primaria}/><Text style={styles.marca}>CENTRAL DE OPERAÇÕES</Text></View>
        <Text style={styles.titulo}>Painel administrativo</Text>
        <View style={styles.tituloSecao}><Text style={styles.subtitulo}>Acompanhamento de ocorrências na sua jurisdição</Text><Pressable accessibilityRole="button" accessibilityLabel="Atualizar ocorrências" onPress={onRecarregar} style={({pressed})=>[styles.atualizar,pressed&&acabamento.pressionado]}><Ionicons name="refresh-outline" size={18} color={cores.primaria}/><Text style={styles.textoFiltro}>Atualizar</Text></Pressable></View>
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
              <View key={status} style={[styles.contador,{borderTopColor:STATUS_VISUAL[status].texto}]}><View style={[styles.ponto,{backgroundColor:STATUS_VISUAL[status].texto}]}/>
                <Text testID={`contador-${status}`} style={[styles.numeroContador, { color: STATUS_VISUAL[status].texto }]}>
                  {String(contagem[status])}
                </Text>
                <Text style={styles.rotuloContador}>{ROTULOS[status]}</Text>
              </View>
            ))}
          </View>
          {total>0&&<View accessible accessibilityLabel={`Distribuição: ${contagem.aberta} abertas, ${contagem.em_andamento} em andamento, ${contagem.resolvido} resolvidas`} style={styles.distribuicao}>{STATUS.filter(status=>contagem[status]>0).map(status=><View key={status} style={{flex:contagem[status],backgroundColor:STATUS_VISUAL[status].texto}}/>)}</View>}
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
              <Ionicons name="file-tray-outline" size={34} color={cores.primaria}/>
              <Text style={styles.textoSecundario}>Nenhuma ocorrência encontrada.</Text>
            </View>
          ) : ocorrencias.map(ocorrencia => {
            const disponiveis = proximosStatus(ocorrencia.status);
            const visual = STATUS_VISUAL[ocorrencia.status];
            return (
              <View key={ocorrencia.id} style={[styles.card,amplo&&styles.cardWeb]}>
                <View style={styles.cardInfo}>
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
                </View>
                {disponiveis.length > 0 && (
                  <View style={[styles.acoes,amplo&&styles.acoesWeb]}>
                    {disponiveis.map(status => (
                      <Pressable key={status} testID={`status-${ocorrencia.id}-${status}`} accessibilityRole="button"
                        accessibilityLabel={`Alterar ocorrência ${ocorrencia.id} para ${ROTULOS[status]}`}
                        style={({pressed})=>[styles.botaoStatus, status === "resolvido" ? styles.botaoResolver : styles.botaoAndamento,pressed&&acabamento.pressionado]}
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
  conteudoWeb:{width:'100%',maxWidth:layout.admin,alignSelf:'center',padding:espaco.xl},
  cabecalho: { paddingVertical:espaco.md, gap: espaco.sm },
  kicker:{flexDirection:'row',alignItems:'center',gap:espaco.sm},
  marca: { ...tipografia.dica, color: cores.primaria,letterSpacing:1.2 },
  titulo: { ...tipografia.tituloTela, color: cores.texto },
  subtitulo: { ...tipografia.secundario, color: cores.textoSecundario,flexShrink:1 },
  atualizar:{minHeight:alturas.alvoToque,flexDirection:'row',alignItems:'center',gap:espaco.sm,paddingHorizontal:espaco.md,borderWidth:1,borderColor:cores.borda,borderRadius:raio.selo,backgroundColor:cores.superficie},
  distribuicao:{flexDirection:'row',height:8,gap:2,overflow:'hidden',borderRadius:raio.selo},
  contadores: { flexDirection: "row", gap: espaco.sm },
  contador: { flex: 1, backgroundColor: cores.superficie, borderWidth: medidas.borda, borderColor: cores.borda, ...acabamento.cartao, borderTopWidth:3,padding: espaco.md, gap: espaco.xs },
  numeroContador: { ...tipografia.destaque },
  rotuloContador: { ...tipografia.dica, color: cores.textoSecundario },
  tituloSecao: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: espaco.sm },
  tituloLista: { ...tipografia.tituloSecao, color: cores.texto },
  textoSecundario: { ...tipografia.secundario, color: cores.textoSecundario },
  filtros: { flexDirection: "row", flexWrap: "wrap", gap: espaco.sm },
  filtro: { paddingHorizontal: espaco.md, paddingVertical: espaco.sm, minHeight: alturas.alvoToque, justifyContent: "center", borderRadius: raio.selo, borderWidth: medidas.borda, borderColor: cores.borda, backgroundColor: cores.superficie },
  filtroSelecionado: { backgroundColor: cores.tinta, borderColor: cores.primaria },
  textoFiltro: { ...tipografia.rotulo, color: cores.textoSecundario },
  textoFiltroSelecionado: { color: cores.primaria },
  card: { backgroundColor: cores.superficie, borderRadius: raio.campo, borderWidth: medidas.borda, borderColor: cores.borda, padding: espaco.lg, gap: espaco.md },
  cardWeb:{flexDirection:"row",alignItems:"center",gap:espaco.xl},
  cardInfo:{flex:1,gap:espaco.sm,minWidth:0},
  acoesWeb:{borderTopWidth:0,paddingTop:0,width:320,justifyContent:"flex-end"},
  cardCabecalho: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: espaco.sm },
  tipo: { ...tipografia.rotulo, color: cores.primaria },
  indicadorStatus: { minHeight: medidas.seloStatus, borderRadius: raio.selo, paddingHorizontal: espaco.sm, paddingVertical: espaco.xs, flexDirection: "row", alignItems: "center", gap: espaco.xs },
  ponto: { width: medidas.pontoStatus, height: medidas.pontoStatus, borderRadius: raio.pilula },
  textoStatus: { ...tipografia.dica },
  descricao: { ...tipografia.corpo, fontWeight: "600", color: cores.texto },
  data: { ...tipografia.secundario, color: cores.textoSecundario },
  acoes: { borderTopWidth: medidas.borda, borderTopColor: cores.borda, paddingTop: espaco.md, flexDirection: "row", flexWrap: "wrap", gap: espaco.sm },
  botaoStatus: { flex: 1, minWidth:120,minHeight: alturas.alvoToque, ...acabamento.cantos, padding: espaco.md, alignItems: "center", justifyContent: "center" },
  botaoAndamento: {...acabamento.secundario,borderColor:cores.primaria},
  botaoResolver: acabamento.positivo,
  textoBotaoStatus: { ...tipografia.rotulo, textAlign: "center" },
  finalizada: { ...tipografia.dica, color: cores.verde },
  estado: { backgroundColor: cores.superficie, borderRadius: raio.campo, borderWidth: medidas.borda, borderColor: cores.borda, padding: espaco.xl, alignItems: "center", gap: espaco.lg },
  textoErro: { ...tipografia.secundario, color: cores.perigo, textAlign: "center" },
  botaoPrimario: { ...acabamento.primario, ...acabamento.cantos, paddingHorizontal: espaco.xl, paddingVertical: espaco.md, minHeight: alturas.controle, justifyContent: "center" },
  textoBotaoPrimario: { ...tipografia.rotulo, color: cores.superficie },
});
