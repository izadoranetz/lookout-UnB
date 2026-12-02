import { Text } from '../Tipografia';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import TelaAdministrativa from './TelaAdministrativa';
import { estilos } from './estilosConfiguracoes';
import { cores, espaco, medidas, layout, opacidade } from '../../theme/admin';

export interface TelaPainelAdminProps {
  token: string;
  onAbrirConfiguracoes: () => void;
  onDetalhar?: (id: string) => void;
  onAbrirRelatorio?: () => void;
}
export default function TelaPainelAdmin({token,onAbrirConfiguracoes,onDetalhar,onAbrirRelatorio}:TelaPainelAdminProps){
  return <View style={styles.container}>
    <View style={styles.toolbar}><View style={styles.acoes}>
      <Pressable testID="abrir-configuracoes" accessibilityRole="button" onPress={onAbrirConfiguracoes} style={({pressed})=>[estilos.botao,estilos.secundario,styles.acao,pressed&&{opacity:opacidade.pressionado}]}><Ionicons name="settings-outline" size={19} color={cores.primaria}/><Text style={[estilos.textoSecundario,styles.rotulo]}>Gerenciar tipos e áreas →</Text></Pressable>
      {onAbrirRelatorio&&<Pressable accessibilityRole="button" onPress={onAbrirRelatorio} style={({pressed})=>[estilos.botao,estilos.secundario,styles.acao,pressed&&{opacity:opacidade.pressionado}]}><Ionicons name="stats-chart-outline" size={19} color={cores.primaria}/><Text style={[estilos.textoSecundario,styles.rotulo]}>Relatório de utilização</Text></Pressable>}
    </View></View>
    <TelaAdministrativa token={token} {...(onDetalhar?{onDetalhar}:{})}/>
  </View>;
}
const styles=StyleSheet.create({container:{flex:1,backgroundColor:cores.fundo},toolbar:{backgroundColor:cores.superficie,borderBottomWidth:medidas.borda,borderBottomColor:cores.borda},acoes:{flexDirection:'row',flexWrap:'wrap',gap:espaco.sm,padding:espaco.md,maxWidth:layout.admin,width:'100%',alignSelf:'center'},acao:{flexDirection:'row',gap:espaco.sm,flexGrow:1,flexBasis:200,minHeight:44},rotulo:{flexShrink:1,textAlign:'center'}});
