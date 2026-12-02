import { Text } from '../components/Tipografia';
import React,{useCallback,useEffect,useState} from 'react';
import { Modal, Pressable, ScrollView, View, StyleSheet, ActivityIndicator, Platform, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MapaCampus from '../components/mapa/MapaCampus';
import { Acao, BotaoIcone, Marca, CartaoOcorrencia, Chip, Erro, u, Vazio } from '../components/fluxos/UI';
import { configuracoes,listarOcorrencias,notificacoes,type Posicao } from '../api/ocorrencias';
import { useRecurso,mensagemErro } from '../hooks/useRecurso';
import { CAMPUS,obterLocalizacao } from '../lib/localizacao';
import { useSessao } from '../contexts/SessaoContext';
import { cores, espaco, raio, alturas, tipografia, layout, elevacao, acabamento } from '../theme';
export default function Mapa(){
  const {usuario,sair}=useSessao();
  const {width}=useWindowDimensions();
  const desktop=Platform.OS==='web'&&width>=layout.desktop;
  const navegacaoFixa=desktop&&width>=1200;
  const [painelAberto,setPainelAberto]=useState(true);
  const [menu,setMenu]=useState(false);const [posicao,setPosicao]=useState<Posicao|null>(null);const [centro,setCentro]=useState<Posicao>(CAMPUS);
  const [recentrar,setRecentrar]=useState(0);
  const [gps,setGps]=useState(false);const [erroGps,setErroGps]=useState<string|null>(null);const [regiao,setRegiao]=useState<string|undefined>();const [tipo,setTipo]=useState<string|undefined>();
  const [lista,setLista]=useState(false);const [novas,setNovas]=useState(0);
  const dados=useRecurso(useCallback(async()=>{const [cfg,ocorrencias]=await Promise.all([configuracoes(),listarOcorrencias('mapa',regiao,tipo)]);return {cfg,ocorrencias};},[regiao,tipo]));
  const localizar=useCallback(async()=>{setGps(true);setErroGps(null);try{const p=await obterLocalizacao();setPosicao(p);setCentro(p);setRegiao(undefined);setRecentrar(v=>v+1);}catch(e){setErroGps(mensagemErro(e));}finally{setGps(false);}},[]);
  useEffect(()=>{void localizar();},[localizar]);
  useEffect(()=>{let ativo=true;const atualizar=()=>notificacoes().then(r=>{if(ativo)setNovas(r.notifications.filter(n=>!n.read).length);}).catch(()=>{});void atualizar();const timer=setInterval(atualizar,30000);return()=>{ativo=false;clearInterval(timer);};},[]);
  const ir=(rota:Href)=>{setMenu(false);router.push(rota);};
  const selecionar=useCallback((id:string)=>router.push({pathname:'/ocorrencia/[id]',params:{id}}),[]);
  const areas=dados.dados?.cfg.areas||[];const tipos=dados.dados?.cfg.tipos||[];const ocorrencias=dados.dados?.ocorrencias||[];
  const opcoes:{rotulo:string;icone:keyof typeof Ionicons.glyphMap;rota:Href}[]=[{rotulo:'Registrar ocorrência',icone:'add-circle-outline',rota:'/registrar'},{rotulo:'Minhas ocorrências',icone:'list-outline',rota:'/minhas'},{rotulo:'Ocorrências acompanhadas',icone:'bookmark-outline',rota:'/acompanhadas'},{rotulo:'Notificações',icone:'notifications-outline',rota:'/notificacoes'},{rotulo:'Preferências de notificação',icone:'options-outline',rota:'/preferencias'},{rotulo:'Estatísticas',icone:'stats-chart-outline',rota:'/estatisticas'},{rotulo:'Minha conta',icone:'person-circle-outline',rota:'/perfil'}];
  if(usuario?.perfil==='administrador')opcoes.push({rotulo:'Painel administrativo',icone:'shield-checkmark-outline',rota:'/admin'});
  const fecharSessao=()=>{setMenu(false);void sair().catch(()=>{});};
  const nav=(fechar?:()=>void)=><>
    <View style={styles.navBrand}><Marca clara/>{fechar&&<Pressable accessibilityRole="button" accessibilityLabel="Fechar menu" onPress={fechar} style={styles.navClose}><Ionicons name="close" size={24} color={cores.superficie}/></Pressable>}</View>
    <View style={styles.navPerfil}><View style={styles.avatar}><Ionicons name="person-outline" size={22} color={cores.primaria}/></View><View style={{flex:1}}><Text numberOfLines={1} style={styles.navNome}>{usuario?.nomeUsuario}</Text><Text style={styles.navPapel}>{usuario?.perfil==='administrador'?'Administrador':'Minha área'}</Text></View></View>
    <ScrollView contentContainerStyle={styles.navLista}>
      <Text style={styles.navSecao}>EXPLORAR</Text>
      <Pressable accessibilityRole="button" accessibilityState={{selected:true}} style={[styles.menuItem,styles.menuAtivo]} onPress={()=>{setMenu(false);setLista(false);}}><Ionicons name="map-outline" size={22} color={cores.superficie}/><Text style={styles.navNome}>Mapa de ocorrências</Text></Pressable>
      {opcoes.map(op=><Pressable key={op.rotulo} accessibilityRole="button" style={({pressed})=>[styles.menuItem,pressed&&styles.menuAtivo]} onPress={()=>ir(op.rota)}><Ionicons name={op.icone} size={22} color={cores.primariaClara}/><Text style={styles.menuTexto}>{op.rotulo}</Text></Pressable>)}
      <View style={styles.navSeparador}/><Pressable accessibilityRole="button" style={styles.menuItem} onPress={fecharSessao}><Ionicons name="log-out-outline" size={22} color={cores.perigoFundo}/><Text style={[styles.menuTexto,{color:cores.perigoFundo}]}>Sair</Text></Pressable>
    </ScrollView>
  </>;
  const listaConteudo=<ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.listaConteudo}>{ocorrencias.length?ocorrencias.map(o=><CartaoOcorrencia key={o.id} item={o}/>):<Vazio texto="Nenhuma ocorrência pendente nesta seleção."/>}</ScrollView>;
  const filtros=<View style={styles.filtros}>
    <View style={styles.filtroLinha}><View style={styles.filtroRotulo}><Ionicons name="location-outline" size={18} color={cores.primaria}/><Text style={styles.filtroTexto}>Área</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}><Chip texto="Todas as áreas" ativo={!regiao} onPress={()=>{setRegiao(undefined);setCentro(posicao||CAMPUS);setRecentrar(v=>v+1);}}/>{areas.map(a=><Chip key={a.id} texto={a.nome} ativo={regiao===a.id} onPress={()=>{setRegiao(a.id);setCentro({latitude:a.latitude,longitude:a.longitude});setRecentrar(v=>v+1);}}/>)}</ScrollView></View>
    <View style={styles.filtroLinha}><View style={styles.filtroRotulo}><Ionicons name="options-outline" size={18} color={cores.primaria}/><Text style={styles.filtroTexto}>Tipo</Text></View><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}><Chip texto="Todos os tipos" ativo={!tipo} onPress={()=>setTipo(undefined)}/>{tipos.map(t=><Chip key={t.id} texto={t.nome} ativo={tipo===t.id} onPress={()=>setTipo(t.id)}/>)}</ScrollView></View>
  </View>;
  const mapa=<View style={styles.mapa}><MapaCampus centro={centro} recentrar={recentrar} usuario={posicao} ocorrencias={ocorrencias} areas={areas} onSelecionar={selecionar}/><View style={styles.mapActions}><BotaoIcone icone="locate-outline" rotulo={gps?'Localizando...':'Minha localização'} desabilitado={gps} onPress={()=>void localizar()} style={styles.mapButton}/><BotaoIcone icone="refresh-outline" rotulo="Atualizar" onPress={()=>void dados.recarregar()} style={styles.mapButton}/></View>{dados.carregando&&<View style={styles.loading}><ActivityIndicator color={cores.primaria}/><Text style={u.subtitulo}>Atualizando</Text></View>}</View>;
  return <SafeAreaView style={u.tela} edges={['top','bottom']}>
    <View style={styles.shell}>
      {navegacaoFixa&&<View style={styles.rail}>{nav()}</View>}
      <View style={styles.main}>
        <View style={[u.cabecalho,styles.topbar]}>{!navegacaoFixa&&<BotaoIcone icone="menu" rotulo="Abrir menu" onPress={()=>setMenu(true)}/>}<View style={{flex:1}}>{navegacaoFixa?<><Text style={styles.paginaTitulo}>Explorar ocorrências</Text><Text style={u.subtitulo}>O que acontece ao seu redor</Text></>:<Marca/>}</View>{desktop&&<Acao texto="Registrar ocorrência" icone="add" onPress={()=>ir('/registrar')}/>}<View><BotaoIcone icone="notifications-outline" rotulo="Notificações" onPress={()=>ir('/notificacoes')}/>{novas>0&&<View pointerEvents="none" style={styles.badge}><Text style={styles.badgeTexto}>{novas>99?'99+':novas}</Text></View>}</View></View>
        {filtros}
        <Erro mensagem={dados.erro} tentar={()=>void dados.recarregar()}/>
        {desktop?<View style={styles.workspace}>
          <View style={styles.mapColumn}>{mapa}<View style={styles.mapFooter}><View style={{flex:1}}><Text style={styles.footerTitulo}>{ocorrencias.length} ocorrência(s) pendente(s)</Text>{erroGps&&<Text style={u.subtitulo}>GPS indisponível. Para registrar, obtenha sua localização real.</Text>}</View><Acao texto={painelAberto?'Ocultar lista':'Ver lista'} secundaria icone={painelAberto?'chevron-forward':'list-outline'} onPress={()=>setPainelAberto(v=>!v)}/></View></View>
          {painelAberto&&<View style={styles.painel}><View style={styles.painelTopo}><Text style={u.secao}>Ocorrências</Text><Text style={u.subtitulo}>Nesta seleção · {ocorrencias.length}</Text></View>{listaConteudo}</View>}
        </View>:<>{lista?<View style={{flex:1}}>{listaConteudo}</View>:mapa}<View style={styles.footer}>{erroGps&&<Text style={u.subtitulo}>GPS indisponível: mapa centralizado na área padrão. Para registrar, obtenha sua localização real.</Text>}<View style={u.separado}><View style={{flex:1}}><Text style={styles.footerTitulo}>{ocorrencias.length} ocorrência(s) pendente(s)</Text><Text style={u.subtitulo}>Explore a região selecionada</Text></View><Acao texto={lista?'Ver mapa':'Ver lista'} secundaria icone={lista?'map-outline':'list-outline'} onPress={()=>setLista(v=>!v)}/></View><Acao texto="Registrar ocorrência" icone="add" onPress={()=>ir('/registrar')}/></View></>}
      </View>
    </View>
    <Modal visible={menu} transparent animationType="fade" onRequestClose={()=>setMenu(false)}><View style={styles.scrim}><Pressable accessibilityRole="button" accessibilityLabel="Fechar menu" style={StyleSheet.absoluteFill} onPress={()=>setMenu(false)}/><SafeAreaView style={styles.drawer} edges={['top','bottom']}>{nav(()=>setMenu(false))}</SafeAreaView></View></Modal>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  shell:{flex:1,flexDirection:'row'},main:{flex:1,minWidth:0},rail:{width:layout.coluna,backgroundColor:cores.primaria},
  topbar:{paddingVertical:espaco.sm,minHeight:72},paginaTitulo:{...tipografia.tituloSecao,color:cores.texto},
  filtros:{backgroundColor:cores.superficie,paddingHorizontal:espaco.lg,paddingVertical:espaco.sm,gap:espaco.sm,borderBottomWidth:1,borderColor:cores.borda},
  filtroLinha:{flexDirection:'row',alignItems:'center',gap:espaco.sm},filtroRotulo:{width:60,flexDirection:'row',alignItems:'center',gap:espaco.xs},filtroTexto:{...tipografia.dica,color:cores.textoSecundario},chips:{gap:espaco.sm,paddingRight:espaco.sm},
  workspace:{flex:1,flexDirection:'row',padding:espaco.md,gap:espaco.md,minHeight:0},mapColumn:{flex:1,minWidth:0,borderWidth:1,borderColor:cores.borda,...acabamento.cartao,overflow:'hidden',backgroundColor:cores.superficie},
  mapa:{flex:1,minHeight:180,position:'relative',backgroundColor:cores.tinta,overflow:'hidden'},mapActions:{position:'absolute',right:espaco.md,top:espaco.md,gap:espaco.sm},mapButton:{backgroundColor:cores.superficie,...elevacao.discreta,borderWidth:1,borderColor:cores.borda},
  loading:{position:'absolute',left:espaco.lg,bottom:espaco.xl,padding:espaco.md,backgroundColor:cores.superficie,borderRadius:raio.campo,flexDirection:'row',gap:espaco.sm,alignItems:'center',...elevacao.discreta},
  painel:{width:layout.painel,...acabamento.cartao,backgroundColor:cores.superficie,borderWidth:1,borderColor:cores.borda,overflow:'hidden'},painelTopo:{padding:espaco.lg,borderBottomWidth:1,borderColor:cores.borda,gap:espaco.xs},listaConteudo:{padding:espaco.md,gap:espaco.md,paddingBottom:espaco.xl},
  mapFooter:{padding:espaco.md,gap:espaco.md,flexDirection:'row',alignItems:'center',borderTopWidth:1,borderColor:cores.borda},footer:{padding:espaco.lg,gap:espaco.md,backgroundColor:cores.superficie,borderTopWidth:1,borderColor:cores.borda},footerTitulo:{...tipografia.rotulo,color:cores.texto},
  badge:{position:'absolute',right:-4,top:-4,backgroundColor:cores.primaria,borderWidth:2,borderColor:cores.superficie,minWidth:22,minHeight:22,borderRadius:raio.pilula,alignItems:'center',justifyContent:'center',paddingHorizontal:espaco.xs},badgeTexto:{...tipografia.dica,color:cores.superficie},
  scrim:{flex:1,backgroundColor:cores.sobreposicao},drawer:{flex:1,width:'88%',maxWidth:340,backgroundColor:cores.primaria},navBrand:{padding:espaco.lg,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:espaco.sm},navClose:{width:alturas.alvoToque,height:alturas.alvoToque,alignItems:'center',justifyContent:'center'},
  navPerfil:{marginHorizontal:espaco.md,padding:espaco.md,backgroundColor:cores.cartografia,...acabamento.cartao,flexDirection:'row',alignItems:'center',gap:espaco.md},avatar:{width:40,height:40,borderRadius:raio.campo,backgroundColor:cores.tinta,alignItems:'center',justifyContent:'center'},navNome:{...tipografia.rotulo,color:cores.superficie,flexShrink:1},navPapel:{...tipografia.dica,color:cores.primariaClara},navLista:{padding:espaco.md,gap:espaco.xs},navSecao:{...tipografia.dica,color:cores.primariaClara,marginVertical:espaco.sm,marginLeft:espaco.md,letterSpacing:1},menuItem:{flexDirection:'row',alignItems:'center',gap:espaco.md,padding:espaco.md,minHeight:alturas.controle,...acabamento.cantos},menuAtivo:{backgroundColor:cores.cartografia},menuTexto:{...tipografia.rotulo,color:cores.primariaClara,flex:1},navSeparador:{height:1,backgroundColor:cores.cartografia,marginVertical:espaco.md},
});
