import { Text } from '../Tipografia';
import React,{useEffect,useState} from 'react';
import { Image,View } from 'react-native';
import { File,Paths } from 'expo-file-system';
import { VideoView,useVideoPlayer } from 'expo-video';
import { Acao,Carregando,Erro,u } from './UI';
import { lerAnexo,type Anexo } from '../../api/ocorrencias';
function Player({uri}:{uri:string}){const player=useVideoPlayer(uri);return <VideoView player={player} nativeControls contentFit="contain" style={{width:'100%',height:250}}/>;}
function VideoLocal({anexo}:{anexo:Anexo}){
  const [uri,setUri]=useState<string|null>(null);const [erro,setErro]=useState<string|null>(null);
  useEffect(()=>{let ativo=true;const f=new File(Paths.cache,`lookout-${Date.now()}-${Math.random().toString(36).slice(2)}.${anexo.mime==='video/quicktime'?'mov':'mp4'}`);
    (async()=>{try{await f.create({overwrite:true});await f.write(anexo.base64,{encoding:'base64'});if(ativo)setUri(f.uri);else if(f.exists)await f.delete();}catch{if(ativo)setErro('Não foi possível preparar o vídeo.');}})();
    return()=>{ativo=false;if(f.exists)void Promise.resolve(f.delete()).catch(()=>{});};
  },[anexo]);
  return erro?<Erro mensagem={erro}/>:uri?<Player uri={uri}/>:<Carregando/>;
}
export default function AnexoOcorrencia({id}:{id:string}){
 const [dados,setDados]=useState<Anexo|null>(null);const [erro,setErro]=useState<string|null>(null);const [ocupado,setOcupado]=useState(false);
 async function carregar(){setOcupado(true);setErro(null);try{setDados(await lerAnexo(id));}catch(e){setErro(e instanceof Error?e.message:'Erro ao carregar anexo.');}finally{setOcupado(false);}}
 return <View style={u.card}><Text style={u.secao}>Foto ou vídeo</Text><Erro mensagem={erro}/>{ocupado?<Carregando/>:dados?dados.mime.startsWith('image/')?<Image source={{uri:`data:${dados.mime};base64,${dados.base64}`}} style={{height:260,width:'100%',backgroundColor:'#E8EEF7',borderRadius:10}} resizeMode="contain"/>:<VideoLocal anexo={dados}/>:<Acao texto="Visualizar anexo" secundaria onPress={()=>void carregar()}/>}</View>;
}
