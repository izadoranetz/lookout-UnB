import { Text } from '../../components/Tipografia';
import React,{useCallback,useState} from 'react';
import {View } from 'react-native';
import { router,useLocalSearchParams } from 'expo-router';
import { Acao,Carregando,Confirmacao,Erro,Selo,Tela,u,TituloSecao,iconeTipo } from '../../components/fluxos/UI';
import AnexoOcorrencia from '../../components/fluxos/AnexoOcorrencia';
import { detalhe,consultarAcompanhamento,acompanhar,votar,excluir,type Voto } from '../../api/ocorrencias';
import { useRecurso,mensagemErro } from '../../hooks/useRecurso';
import { useSessao } from '../../contexts/SessaoContext';
import { atualizarStatusAdmin } from '../../api/admin';
import type { StatusOcorrencia } from '../../components/admin/PainelAdministrativo';
export default function Detalhes(){
  const params=useLocalSearchParams<{id:string}>();const id=params.id;const {usuario,token}=useSessao();
  const dados=useRecurso(useCallback(async()=>{const [o,f]=await Promise.all([detalhe(id),consultarAcompanhamento(id)]);return {o,seguindo:f.following};},[id]));
  const [ocupado,setOcupado]=useState(false);const [erro,setErro]=useState<string|null>(null);const [confirmar,setConfirmar]=useState<'excluir'|StatusOcorrencia|null>(null);
  async function operacao(fn:()=>Promise<void>){if(ocupado)return;setOcupado(true);setErro(null);try{await fn();}catch(e){setErro(mensagemErro(e));}finally{setOcupado(false);}}
  const o=dados.dados?.o;const seguindo=!!dados.dados?.seguindo;
  const admin=usuario?.perfil==='administrador'&&(usuario.todasAreas===true||(!!o?.areaId&&!!usuario.areasIds?.includes(o.areaId)));
  const podeExcluir=admin||!!o?.meu&&o.status==='aberta';
  return <Tela titulo="Detalhes da ocorrência"><Erro mensagem={dados.erro} tentar={()=>void dados.recarregar()}/>{dados.carregando&&!o?<Carregando/>:o&&<>
    <View style={u.card}><View style={u.separado}><View style={{flex:1}}><TituloSecao titulo={o.tipo} icone={iconeTipo(o.tipo)}/></View><Selo status={o.status}/></View><Text style={u.texto}>{o.descricao}</Text><Text style={u.subtitulo}>Registrada em {new Date(o.criadaEm).toLocaleString('pt-BR')}</Text><Text style={u.subtitulo}>Atualizada em {new Date(o.statusAtualizadoEm||o.criadaEm).toLocaleString('pt-BR')}</Text><Text style={u.subtitulo}>{o.latitude!==null&&o.longitude!==null?`Localização: ${o.latitude.toFixed(6)}, ${o.longitude.toFixed(6)}`:'Localização não informada'}</Text>{o.meu&&<Text style={u.subtitulo}>Você registrou esta ocorrência.</Text>}</View>
    {o.anexo&&<AnexoOcorrencia id={id}/>}
    <View style={u.card}><TituloSecao titulo="Esta ocorrência procede?" icone="checkmark-circle-outline"/><Text style={u.subtitulo}>Seu voto pode ser alterado, mas não é contado duas vezes.</Text><View style={u.linha}>{(['confirmar','negar'] as Voto[]).map(v=><Acao key={v} texto={v==='confirmar'?`Confirmar (${o.confirmacoes||0})`:`Não encontrei (${o.negacoes||0})`} secundaria={o.meuVoto!==v} positivo={v==='confirmar'&&o.meuVoto===v} disabled={ocupado} style={{flex:1}} onPress={()=>void operacao(async()=>{const atual=await votar(id,v);dados.setDados({o:atual,seguindo});})}/>)}</View></View>
    <View style={u.card}><TituloSecao titulo="Acompanhamento" icone="bookmark-outline"/><Text style={u.subtitulo}>{seguindo?'Você receberá notificações sobre as mudanças de status.':'Acompanhe para receber atualizações.'}</Text><Acao texto={seguindo?'Deixar de acompanhar':'Acompanhar ocorrência'} secundaria={seguindo} disabled={ocupado} onPress={()=>void operacao(async()=>{const r=await acompanhar(id,!seguindo);dados.setDados({o,seguindo:r.following});})}/></View>
    {admin&&o.status!=='resolvido'&&<View style={u.card}><TituloSecao titulo="Gerenciar status" icone="shield-checkmark-outline"/>{o.status==='aberta'&&<Acao texto="Mover para Em andamento" secundaria disabled={ocupado} onPress={()=>setConfirmar('em_andamento')}/>}<Acao texto="Resolver ocorrência" positivo disabled={ocupado} onPress={()=>setConfirmar('resolvido')}/></View>}
    {podeExcluir&&<Acao texto="Excluir ocorrência" perigo disabled={ocupado} onPress={()=>setConfirmar('excluir')}/>}
    {confirmar&&<Confirmacao titulo={confirmar==='excluir'?'Confirmar exclusão':'Confirmar alteração de status'} descricao={confirmar==='excluir'?'A ocorrência deixará de aparecer no mapa, nas listas e nas estatísticas.':'A alteração de status não poderá ser revertida.'} perigo={confirmar==='excluir'} ocupado={ocupado} onCancelar={()=>setConfirmar(null)} onConfirmar={()=>void operacao(async()=>{if(confirmar==='excluir'){await excluir(id);router.replace('/');}else if(token){await atualizarStatusAdmin(token,id,confirmar);setConfirmar(null);await dados.recarregar();}})}/>}
    <Erro mensagem={erro}/>
  </>}</Tela>;
}
