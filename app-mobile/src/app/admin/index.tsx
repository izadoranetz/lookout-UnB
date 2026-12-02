import React,{useCallback,useState} from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router,useFocusEffect } from 'expo-router';
import TelaPainelAdmin from '../../components/admin/TelaPainelAdmin';
import { Acao,Cabecalho,u } from '../../components/fluxos/UI';
import { useSessao } from '../../contexts/SessaoContext';
export default function Admin(){const {token}=useSessao();const [focado,setFocado]=useState(true);useFocusEffect(useCallback(()=>{setFocado(true);return()=>setFocado(false);},[]));return <SafeAreaView style={u.tela} edges={['top','bottom']}><Cabecalho titulo="Administração"/><View style={{flex:1}}>{token&&focado&&<TelaPainelAdmin token={token} onAbrirConfiguracoes={()=>router.push('/admin/configuracoes')} onDetalhar={id=>router.push({pathname:'/ocorrencia/[id]',params:{id}})}/>}</View><View style={{padding:12,backgroundColor:'white'}}><Acao texto="Relatório de utilização" secundaria onPress={()=>router.push('/admin/relatorio')}/></View></SafeAreaView>;}
