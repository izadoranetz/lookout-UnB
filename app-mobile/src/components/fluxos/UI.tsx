import React, { type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { cores,espaco,raio } from '../../theme';
import type { Ocorrencia,Status } from '../../api/ocorrencias';
import { rotuloStatus } from '../../api/ocorrencias';
export const u=StyleSheet.create({
  tela:{flex:1,backgroundColor:cores.fundo},conteudo:{padding:16,paddingBottom:32,gap:14,width:'100%',maxWidth:780,alignSelf:'center'},
  cabecalho:{flexDirection:'row',alignItems:'center',gap:12,paddingHorizontal:16,paddingVertical:14,backgroundColor:cores.primaria},
  titulo:{fontSize:20,fontWeight:'700',color:cores.superficie,flex:1},subtitulo:{fontSize:13,color:cores.textoSecundario,lineHeight:20},
  secao:{fontSize:18,fontWeight:'700',color:cores.texto},texto:{fontSize:15,color:cores.texto,lineHeight:22},
  card:{padding:16,gap:10,borderRadius:raio.campo,borderColor:cores.borda,borderWidth:1,backgroundColor:cores.superficie},
  linha:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},separado:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8},
  botao:{minHeight:46,paddingHorizontal:14,paddingVertical:10,borderRadius:raio.campo,backgroundColor:cores.primaria,alignItems:'center',justifyContent:'center'},
  secundario:{backgroundColor:cores.superficie,borderColor:cores.borda,borderWidth:1},perigo:{backgroundColor:cores.perigo},
  textoBotao:{fontSize:15,fontWeight:'600',color:cores.superficie,textAlign:'center'},textoSecundario:{color:cores.primaria},
  chip:{paddingVertical:9,paddingHorizontal:12,borderRadius:22,borderWidth:1,borderColor:cores.borda,backgroundColor:cores.superficie},chipAtivo:{backgroundColor:cores.primaria,borderColor:cores.primaria},
  erro:{backgroundColor:cores.perigoFundo,borderRadius:raio.campo,padding:12,gap:8},textoErro:{color:cores.perigo,fontSize:14},
  input:{padding:12,borderWidth:1,borderColor:cores.borda,borderRadius:raio.campo,backgroundColor:cores.superficie,color:cores.texto,minHeight:46,fontSize:16},
  centro:{alignItems:'center',justifyContent:'center',padding:espaco.xl,gap:10},
});
export function Cabecalho({titulo,acao,voltar=true}:{titulo:string;acao?:ReactNode;voltar?:boolean}){return <View style={u.cabecalho}>{voltar&&<Pressable accessibilityLabel="Voltar" accessibilityRole="button" onPress={()=>router.canGoBack()?router.back():router.replace('/')} hitSlop={12}><Ionicons name="arrow-back" size={25} color="white"/></Pressable>}<Text accessibilityRole="header" style={u.titulo}>{titulo}</Text>{acao}</View>;}
export function Tela({titulo,children,acao}:{titulo:string;children:ReactNode;acao?:ReactNode}){return <SafeAreaView style={u.tela} edges={['top','bottom']}><Cabecalho titulo={titulo} acao={acao}/><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={u.conteudo}>{children}</ScrollView></SafeAreaView>;}
export function Acao({texto,onPress,secundaria=false,perigo=false,disabled=false,style}:{texto:string;onPress:()=>void;secundaria?:boolean;perigo?:boolean;disabled?:boolean;style?:StyleProp<ViewStyle>}){return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={[u.botao,secundaria&&u.secundario,perigo&&u.perigo,disabled&&{opacity:.5},style]}><Text style={[u.textoBotao,secundaria&&u.textoSecundario]}>{texto}</Text></Pressable>;}
export function Chip({texto,ativo,onPress}:{texto:string;ativo:boolean;onPress:()=>void}){return <Pressable accessibilityRole="button" accessibilityState={{selected:ativo}} onPress={onPress} style={[u.chip,ativo&&u.chipAtivo]}><Text style={{color:ativo?'white':cores.texto,fontWeight:'600'}}>{texto}</Text></Pressable>;}
export function Erro({mensagem,tentar}:{mensagem:string|null|undefined;tentar?:()=>void}){return mensagem?<View style={u.erro} accessibilityRole="alert"><Text style={u.textoErro}>{mensagem}</Text>{tentar&&<Acao texto="Tentar novamente" secundaria onPress={tentar}/>}</View>:null;}
export function Carregando(){return <View style={u.centro}><ActivityIndicator color={cores.primaria} size="large"/><Text style={u.subtitulo}>Carregando...</Text></View>;}
export function Vazio({texto}:{texto:string}){return <View style={[u.card,u.centro]}><Ionicons name="information-circle-outline" size={30} color={cores.textoSecundario}/><Text style={[u.subtitulo,{textAlign:'center'}]}>{texto}</Text></View>;}
const visuais:Record<Status,{fundo:string;texto:string}>={aberta:{fundo:'#FEF0C7',texto:'#B54708'},em_andamento:{fundo:'#DCE6F5',texto:'#003070'},resolvido:{fundo:'#DDF1DE',texto:'#007008'}};
export function Selo({status}:{status:Status}){const v=visuais[status]||visuais.aberta;return <View style={{backgroundColor:v.fundo,paddingHorizontal:10,paddingVertical:5,borderRadius:8}}><Text style={{color:v.texto,fontWeight:'600',fontSize:12}}>{rotuloStatus[status]||'Aberta'}</Text></View>;}
export function CartaoOcorrencia({item}:{item:Ocorrencia}){return <Pressable accessibilityRole="button" style={u.card} onPress={()=>router.push({pathname:'/ocorrencia/[id]',params:{id:item.id}})}><View style={u.separado}><Text style={u.secao}>{item.tipo}</Text><Selo status={item.status||'aberta'}/></View><Text style={u.texto} numberOfLines={3}>{item.descricao}</Text><Text style={u.subtitulo}>{new Date(item.criadaEm).toLocaleString('pt-BR')}{item.anexo?'  •  Anexo':''}</Text><Text style={{color:cores.primaria,fontWeight:'600'}}>Ver detalhes →</Text></Pressable>;}
export function Confirmacao({titulo,descricao,onCancelar,onConfirmar,ocupado=false,perigo=false}:{titulo:string;descricao:string;onCancelar:()=>void;onConfirmar:()=>void;ocupado?:boolean;perigo?:boolean}){return <View style={[u.card,{borderColor:perigo?cores.perigo:cores.primaria}]}><Text style={u.secao}>{titulo}</Text><Text style={u.texto}>{descricao}</Text><View style={u.linha}><Acao texto="Cancelar" secundaria onPress={onCancelar} disabled={ocupado} style={{flex:1}}/><Acao texto={ocupado?'Aguarde...':'Confirmar'} perigo={perigo} onPress={onConfirmar} disabled={ocupado} style={{flex:1}}/></View></View>;}
