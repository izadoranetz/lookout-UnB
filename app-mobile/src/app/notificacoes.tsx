import { Text } from '../components/Tipografia';
import { cores } from '../theme';
import React,{useCallback,useEffect} from 'react';
import {Pressable,View } from 'react-native';
import { router } from 'expo-router';
import { Acao,Carregando,Erro,Tela,u,Vazio,TituloSecao } from '../components/fluxos/UI';
import { notificacoes } from '../api/ocorrencias';
import { requisitar } from '../api/http';
import { useRecurso } from '../hooks/useRecurso';
export default function Notificacoes(){const dados=useRecurso(useCallback(async()=>{const r=await notificacoes();return r.notifications;},[]));useEffect(()=>{const t=setInterval(()=>void dados.recarregar(),30000);return()=>clearInterval(t);},[dados.recarregar]);return <Tela titulo="Notificações"><Text style={u.subtitulo}>Atualizações de ocorrências acompanhadas e novas ocorrências na sua região de interesse.</Text><View style={u.linha}><Acao texto="Atualizar" icone="refresh-outline" secundaria onPress={()=>void dados.recarregar()}/><Acao texto="Preferências" icone="options-outline" secundaria onPress={()=>router.push('/preferencias')}/></View><Erro mensagem={dados.erro} tentar={()=>void dados.recarregar()}/>{dados.carregando&&!dados.dados?<Carregando/>:!dados.dados?.length?<Vazio texto="Você ainda não recebeu notificações."/>:dados.dados.map(n=><Pressable key={n.id} style={[u.card,!n.read&&{borderLeftColor:cores.primaria,borderLeftWidth:4,backgroundColor:cores.tinta}]} accessibilityRole="button" onPress={()=>{void requisitar(`/me/notifications/${encodeURIComponent(n.id)}/read`,'PATCH').catch(()=>{});router.push({pathname:'/ocorrencia/[id]',params:{id:n.occurrenceId}});}}><View style={u.separado}><View style={{flex:1}}><TituloSecao titulo={n.title} icone="notifications-outline"/></View>{!n.read&&<Text style={{color:cores.primaria,fontWeight:'700'}}>Nova</Text>}</View><Text style={u.texto}>{n.body}</Text><Text style={u.subtitulo}>{new Date(n.createdAt).toLocaleString('pt-BR')}</Text></Pressable>)}</Tela>;}
