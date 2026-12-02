import { Text } from '../Tipografia';
import React,{useCallback,useState} from 'react';
import { View} from 'react-native';
import { Acao,Carregando,CartaoOcorrencia,Chip,Erro,Tela,u,Vazio } from './UI';
import { acompanhadas,listarOcorrencias,rotuloStatus,type Status } from '../../api/ocorrencias';
import { useRecurso } from '../../hooks/useRecurso';
export default function ListaOcorrencias({modo}:{modo:'minhas'|'acompanhadas'}){const dados=useRecurso(useCallback(async()=>modo==='minhas'?await listarOcorrencias('minhas'):(await acompanhadas()).occurrences,[modo]));const [filtro,setFiltro]=useState<Status|'todos'>('todos');const lista=(dados.dados||[]).filter(o=>filtro==='todos'||o.status===filtro);
return <Tela titulo={modo==='minhas'?'Minhas ocorrências':'Ocorrências acompanhadas'}><Text style={u.subtitulo}>{modo==='minhas'?'Histórico das ocorrências que você registrou.':'Acompanhe as atualizações das ocorrências selecionadas.'}</Text><View style={u.linha}><Chip texto="Todas" ativo={filtro==='todos'} onPress={()=>setFiltro('todos')}/>{(Object.keys(rotuloStatus) as Status[]).map(s=><Chip key={s} texto={rotuloStatus[s]} ativo={filtro===s} onPress={()=>setFiltro(s)}/>)}</View><Acao texto="Atualizar lista" icone="refresh-outline" secundaria onPress={()=>void dados.recarregar()}/><Erro mensagem={dados.erro} tentar={()=>void dados.recarregar()}/>{dados.carregando?<Carregando/>:!lista.length?<Vazio texto="Nenhuma ocorrência encontrada."/>:lista.map(o=><CartaoOcorrencia key={o.id} item={o}/>)}</Tela>;}
