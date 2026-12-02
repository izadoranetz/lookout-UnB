import { Text, TextInput } from '../Tipografia';
import React, { useState, type ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { cores, espaco, raio, alturas, tipografia, layout, elevacao, opacidade, acabamento } from '../../theme';
import type { Ocorrencia, Status } from '../../api/ocorrencias';
import { rotuloStatus } from '../../api/ocorrencias';
type Icone = keyof typeof Ionicons.glyphMap;
export const u = StyleSheet.create({
  tela:{flex:1,backgroundColor:cores.fundo},
  conteudo:{padding:espaco.lg,paddingBottom:espaco.xxxl,gap:espaco.lg,width:'100%',maxWidth:layout.leitura,alignSelf:'center'},
  cabecalho:{flexDirection:'row',alignItems:'center',gap:espaco.md,paddingHorizontal:espaco.lg,minHeight:alturas.cabecalho,backgroundColor:cores.superficie,borderBottomWidth:2,borderBottomColor:cores.tintaBorda},
  titulo:{...tipografia.tituloSecao,color:cores.texto,flex:1},subtitulo:{...tipografia.secundario,color:cores.textoSecundario},
  secao:{...tipografia.tituloSecao,color:cores.texto},texto:{...tipografia.corpo,color:cores.texto},
  card:{padding:espaco.lg,gap:espaco.md,...acabamento.cartao,borderColor:cores.borda,borderWidth:1,backgroundColor:cores.superficie},
  linha:{flexDirection:'row',alignItems:'center',gap:espaco.sm,flexWrap:'wrap'},separado:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:espaco.sm,flexWrap:'wrap'},
  botao:{minHeight:alturas.controle,paddingHorizontal:espaco.lg,paddingVertical:espaco.sm,...acabamento.cantos,...acabamento.primario,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:espaco.sm},
  secundario:acabamento.secundario,perigo:acabamento.perigo,
  confirmarPerigo:acabamento.perigoSolido,positivo:acabamento.positivo,
  textoBotao:{...tipografia.rotulo,fontWeight:'700',color:cores.superficie,textAlign:'center',flexShrink:1},textoSecundario:{color:cores.primaria},textoPerigo:{color:cores.perigo},
  chip:{minHeight:alturas.alvoToque,paddingHorizontal:espaco.md,paddingVertical:espaco.sm,borderRadius:raio.pilula,borderWidth:1,borderBottomWidth:2,borderColor:cores.borda,backgroundColor:cores.superficie,flexDirection:'row',alignItems:'center',gap:espaco.xs},
  chipAtivo:{backgroundColor:cores.tinta,borderColor:cores.primaria},
  erro:{backgroundColor:cores.perigoFundo,borderRadius:raio.campo,padding:espaco.md,gap:espaco.sm,borderLeftWidth:3,borderLeftColor:cores.perigo},textoErro:{...tipografia.secundario,color:cores.perigo,flex:1},
  input:{padding:espaco.md,borderWidth:1,borderColor:cores.borda,...acabamento.campo,backgroundColor:cores.superficie,color:cores.texto,minHeight:alturas.controle,fontSize:tipografia.corpo.fontSize},
  centro:{alignItems:'center',justifyContent:'center',padding:espaco.xl,gap:espaco.md},
});
const s = StyleSheet.create({
  marca:{flexDirection:'row',alignItems:'center',gap:espaco.sm}, marcaTexto:{...tipografia.marca,color:cores.primaria,letterSpacing:-.6},
  simbolo:{width:40,height:40,borderRadius:raio.campo,backgroundColor:cores.primaria,alignItems:'center',justifyContent:'center'},
  iconButton:{width:alturas.alvoToque,height:alturas.alvoToque,...acabamento.cantos,...acabamento.secundario,alignItems:'center',justifyContent:'center',backgroundColor:cores.tinta},
  pagina:{padding:espaco.xl,paddingBottom:espaco.hero},
  cardOcorrencia:{flexDirection:'row',alignItems:'flex-start',padding:espaco.md,gap:espaco.md},
  tipoIcone:{width:48,height:48,borderRadius:raio.campo,backgroundColor:cores.tinta,alignItems:'center',justifyContent:'center'},
  selo:{minHeight:28,paddingHorizontal:espaco.sm,paddingVertical:espaco.xs,borderRadius:raio.selo,flexDirection:'row',alignItems:'center',gap:espaco.xs,alignSelf:'flex-start'},
  ponto:{width:8,height:8,borderRadius:4},
  tituloItem:{...tipografia.rotulo,color:cores.texto},
  vazia:{borderStyle:'dashed',minHeight:164},
  feedback:{flexDirection:'row',alignItems:'center',gap:espaco.sm},
});
export function Marca({clara=false}:{clara?:boolean}){return <View style={s.marca}><View style={[s.simbolo,clara&&{backgroundColor:cores.superficie}]}><Ionicons name="location-outline" size={24} color={clara?cores.primaria:cores.superficie}/></View><Text style={[s.marcaTexto,clara&&{color:cores.superficie}]}>Lookout</Text></View>;}
export function BotaoIcone({icone,rotulo,onPress,desabilitado=false,style}:{icone:Icone;rotulo:string;onPress:()=>void;desabilitado?:boolean;style?:StyleProp<ViewStyle>}){return <Pressable accessibilityRole="button" accessibilityLabel={rotulo} accessibilityState={{disabled:desabilitado}} disabled={desabilitado} onPress={onPress} style={({pressed})=>[s.iconButton,pressed&&acabamento.pressionado,desabilitado&&{opacity:opacidade.desabilitado},style]}><Ionicons name={icone} size={22} color={cores.primaria}/></Pressable>;}
export function Cabecalho({titulo,acao,voltar=true}:{titulo:string;acao?:ReactNode;voltar?:boolean}){return <View style={u.cabecalho}>{voltar&&<BotaoIcone icone="arrow-back" rotulo="Voltar" onPress={()=>router.canGoBack()?router.back():router.replace('/')}/>}<Text accessibilityRole="header" style={u.titulo}>{titulo}</Text>{acao}</View>;}
export function Tela({titulo,children,acao}:{titulo:string;children:ReactNode;acao?:ReactNode}){const {width}=useWindowDimensions();return <SafeAreaView style={u.tela} edges={['top','bottom']}><Cabecalho titulo={titulo} acao={acao}/><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[u.conteudo,width>=layout.desktop&&s.pagina]}>{children}</ScrollView></SafeAreaView>;}
export function Acao({texto,onPress,secundaria=false,perigo=false,positivo=false,confirmarPerigo=false,disabled=false,icone,style}:{texto:string;onPress:()=>void;secundaria?:boolean;perigo?:boolean;positivo?:boolean;confirmarPerigo?:boolean;disabled?:boolean;icone?:Icone;style?:StyleProp<ViewStyle>}){const cor=perigo&&!confirmarPerigo?cores.perigo:secundaria&&!perigo&&!positivo?cores.primaria:cores.superficie;return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress} style={({pressed})=>[u.botao,secundaria&&u.secundario,positivo&&u.positivo,perigo&&u.perigo,confirmarPerigo&&u.confirmarPerigo,disabled&&{opacity:opacidade.desabilitado},pressed&&acabamento.pressionado,style]}>{icone&&<View style={[acabamento.icone,{backgroundColor:cor===cores.superficie?acabamento.iconeClaro:cores.tinta}]}><Ionicons name={icone} size={19} color={cor}/></View>}<Text style={[u.textoBotao,{color:cor}]}>{texto}</Text></Pressable>;}
export function Chip({texto,ativo,onPress}:{texto:string;ativo:boolean;onPress:()=>void}){return <Pressable accessibilityRole="button" accessibilityState={{selected:ativo}} onPress={onPress} style={({pressed})=>[u.chip,ativo&&u.chipAtivo,pressed&&acabamento.pressionado]}>{ativo&&<Ionicons name="checkmark" size={16} color={cores.primaria}/>}<Text style={[tipografia.rotulo,{color:ativo?cores.primaria:cores.textoSecundario}]}>{texto}</Text></Pressable>;}
export function Erro({mensagem,tentar}:{mensagem:string|null|undefined;tentar?:()=>void}){return mensagem?<View style={u.erro} accessibilityRole="alert"><View style={s.feedback}><Ionicons name="alert-circle-outline" color={cores.perigo} size={22}/><Text style={u.textoErro}>{mensagem}</Text></View>{tentar&&<Acao texto="Tentar novamente" secundaria onPress={tentar}/>}</View>:null;}
export function Carregando(){return <View style={u.centro}><ActivityIndicator color={cores.primaria} size="large"/><Text style={u.subtitulo}>Carregando...</Text></View>;}
export function Vazio({texto}:{texto:string}){return <View style={[u.card,u.centro,s.vazia]}><View style={s.tipoIcone}><Ionicons name="layers-outline" size={26} color={cores.primaria}/></View><Text style={[u.subtitulo,{textAlign:'center'}]}>{texto}</Text></View>;}
const visuais:Record<Status,{fundo:string;texto:string}>={aberta:cores.status.aberta,em_andamento:cores.status.emAndamento,resolvido:cores.status.resolvido};
export function Selo({status}:{status:Status}){const v=visuais[status]||visuais.aberta;return <View style={[s.selo,{backgroundColor:v.fundo}]}><View style={[s.ponto,{backgroundColor:v.texto}]}/><Text style={[tipografia.dica,{color:v.texto}]}>{rotuloStatus[status]||'Aberta'}</Text></View>;}
export function iconeTipo(tipo:string):Icone{const t=tipo.toLowerCase();if(t.includes('ilumina'))return 'bulb-outline';if(t.includes('infraestrutura'))return 'construct-outline';if(t.includes('seguran'))return 'shield-checkmark-outline';if(t.includes('limpeza')||t.includes('ambiente'))return 'leaf-outline';if(t.includes('trânsito')||t.includes('transito'))return 'car-outline';if(t.includes('acessibilidade'))return 'accessibility-outline';if(t.includes('incêndio')||t.includes('incendio'))return 'flame-outline';return 'location-outline';}
export function CartaoOcorrencia({item}:{item:Ocorrencia}){return <Pressable accessibilityRole="button" style={({pressed})=>[u.card,s.cardOcorrencia,pressed&&{backgroundColor:cores.tinta}]} onPress={()=>router.push({pathname:'/ocorrencia/[id]',params:{id:item.id}})}><View style={s.tipoIcone}><Ionicons name={iconeTipo(item.tipo)} size={23} color={cores.primaria}/></View><View style={{flex:1,minWidth:0,gap:espaco.sm}}><View style={u.separado}><Text style={s.tituloItem}>{item.tipo}</Text><Selo status={item.status||'aberta'}/></View><Text style={u.texto} numberOfLines={3}>{item.descricao}</Text><Text style={u.subtitulo}>{new Date(item.criadaEm).toLocaleString('pt-BR')}{item.anexo?'  •  Anexo':''}</Text><Text style={[tipografia.dica,{color:cores.primaria}]}>Ver detalhes</Text></View><Ionicons name="chevron-forward" size={18} color={cores.textoSecundario}/></Pressable>;}
export function Confirmacao({titulo,descricao,onCancelar,onConfirmar,ocupado=false,perigo=false}:{titulo:string;descricao:string;onCancelar:()=>void;onConfirmar:()=>void;ocupado?:boolean;perigo?:boolean}){return <View style={[u.card,elevacao.discreta,{borderColor:perigo?cores.perigo:cores.primaria}]}><Text style={u.secao}>{titulo}</Text><Text style={u.texto}>{descricao}</Text><View style={u.linha}><Acao texto="Cancelar" secundaria onPress={onCancelar} disabled={ocupado} style={{flex:1}}/><Acao texto={ocupado?'Aguarde...':'Confirmar'} perigo={perigo} confirmarPerigo={perigo} onPress={onConfirmar} disabled={ocupado} style={{flex:1}}/></View></View>;}

export function Entrada({style,onFocus,onBlur,...props}:TextInputProps){const [foco,setFoco]=useState(false);return <TextInput {...props} placeholderTextColor={cores.textoSecundario} onFocus={e=>{setFoco(true);onFocus?.(e);}} onBlur={e=>{setFoco(false);onBlur?.(e);}} style={[u.input,style,foco&&{borderColor:cores.primaria,borderWidth:2}]}/>;}
export function TituloSecao({titulo,icone,subtitulo}:{titulo:string;icone:Icone;subtitulo?:string}){return <View style={{flexDirection:'row',alignItems:'center',gap:espaco.md}}><View style={s.tipoIcone}><Ionicons name={icone} size={23} color={cores.primaria}/></View><View style={{flex:1,gap:espaco.xs}}><Text style={u.secao}>{titulo}</Text>{subtitulo&&<Text style={u.subtitulo}>{subtitulo}</Text>}</View></View>;}
