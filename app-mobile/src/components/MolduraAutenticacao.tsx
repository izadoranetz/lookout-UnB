import { Text } from './Tipografia';
import React, { type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { Marca } from './fluxos/UI';
import { cores, espaco, layout, raio, tipografia } from '../theme';

// Arte vetorial original: cartografia abstrata, sem mapas ou dados de usuários.
function Cartografia(){return <Svg width="100%" height="100%" viewBox="0 0 480 480" preserveAspectRatio="xMidYMid slice">
  <G stroke={cores.cartografia} fill="none" strokeWidth={1.5}>
    {Array.from({length:10},(_,i)=><Path key={i} d={`M-50 ${38+i*43} C100 ${-25+i*43}, 180 ${130+i*43}, 330 ${45+i*43} S510 ${32+i*43},550 ${70+i*43}`}/>)}
    {Array.from({length:8},(_,i)=><Path key={i} d={`M${-60+i*75} -30 C${40+i*75} 110,${-20+i*75} 230,${75+i*75} 510`}/>)}
  </G>
  <G fill="none" stroke={cores.cartografiaClara} strokeOpacity={.42}>{[44,76,108,140].map(r=><Circle key={r} cx={295} cy={225} r={r}/>)}</G>
  <Path d="M36 350 L145 294 L201 337 L295 225 L415 149" stroke={cores.cartografiaClara} strokeWidth={2.5} strokeDasharray="6 9" fill="none"/>
  <Circle cx={145} cy={294} r={5} fill={cores.cartografiaClara}/><Circle cx={415} cy={149} r={5} fill={cores.cartografiaClara}/>
  <Path d="M295 169 C266 169 250 190 250 214 C250 245 295 284 295 284 C295 284 340 245 340 214 C340 190 324 169 295 169 Z" fill={cores.superficie}/><Circle cx={295} cy={213} r={16} fill={cores.primaria}/>
</Svg>;}
export function MolduraAutenticacao({children,cadastro=false}:{children:ReactNode;cadastro?:boolean}){
  const {width}=useWindowDimensions();const amplo=Platform.OS==='web'&&width>=layout.desktop;
  return <SafeAreaView style={s.tela} edges={['top','bottom']}><StatusBar style="dark"/><KeyboardAvoidingView style={s.tela} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.rolagem,amplo&&s.rolagemWeb]} bounces={false}>
    <View style={[s.hero,amplo&&s.heroWeb]}><View style={StyleSheet.absoluteFill} pointerEvents="none"><Cartografia/></View><View style={s.heroConteudo}><Marca clara/><View style={s.mensagem}><Text style={[s.heroTitulo,amplo&&s.heroTituloWeb]}>{cadastro?'Faça parte da mudança.':'Um olhar sobre os espaços ao redor.'}</Text>{amplo&&<Text style={s.heroSub}>Registre, acompanhe e ajude a transformar os lugares que você compartilha.</Text>}</View>{amplo&&<View style={s.legenda}><View style={s.ponto}/><Text style={s.heroSub}>Localização · Colaboração · Acompanhamento</Text></View>}</View></View>
    <View style={[s.formArea,amplo&&s.formAreaWeb]}><View style={s.form}>{children}</View></View>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
const s=StyleSheet.create({tela:{flex:1,backgroundColor:cores.superficie},rolagem:{flexGrow:1},rolagemWeb:{flexDirection:'row',alignItems:'stretch',padding:espaco.lg,gap:espaco.xxl},hero:{minHeight:220,backgroundColor:cores.primaria,overflow:'hidden',padding:espaco.xl,justifyContent:'space-between'},heroWeb:{flex:1,borderRadius:raio.sheet,borderTopRightRadius:raio.corte,borderBottomLeftRadius:raio.corte,minHeight:620,padding:espaco.xxxl},heroConteudo:{flex:1,justifyContent:'space-between',gap:espaco.xxl},mensagem:{gap:espaco.lg,maxWidth:420},heroTitulo:{...tipografia.tituloTela,color:cores.superficie,maxWidth:280},heroTituloWeb:{...tipografia.editorial,maxWidth:420,letterSpacing:-1.1},heroSub:{...tipografia.corpo,color:cores.primariaClara,maxWidth:420},legenda:{flexDirection:'row',alignItems:'center',gap:espaco.sm},ponto:{width:8,height:8,borderRadius:4,backgroundColor:cores.superficie},formArea:{flex:1,padding:espaco.xl,justifyContent:'center'},formAreaWeb:{flex:1,padding:espaco.xxxl},form:{width:'100%',maxWidth:layout.autenticacao,alignSelf:'center',gap:espaco.lg}});
