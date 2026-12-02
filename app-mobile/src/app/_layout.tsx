import { useFonts } from 'expo-font';
import { Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold } from '@expo-google-fonts/manrope';
import { SpaceGrotesk_400Regular, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { FontesProntas } from '../components/Tipografia';
import { Stack } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessaoProvider, useSessao } from '../contexts/SessaoContext';
import { cores } from '../theme';
import FocoWeb from '../components/FocoWeb';
function Rotas() {
  const { estaLogado, carregando, usuario } = useSessao();
  if(carregando) return <View style={{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:cores.fundo}}><ActivityIndicator size="large" color={cores.primaria}/></View>;
  return <Stack screenOptions={{headerShown:false}}>
    <Stack.Protected guard={estaLogado}>
      <Stack.Screen name="index"/>
      <Stack.Screen name="registrar"/>
      <Stack.Screen name="ocorrencia/[id]"/>
      <Stack.Screen name="minhas"/>
      <Stack.Screen name="acompanhadas"/>
      <Stack.Screen name="notificacoes"/>
      <Stack.Screen name="preferencias"/>
      <Stack.Screen name="perfil"/>
      <Stack.Screen name="estatisticas/index"/>
      <Stack.Protected guard={usuario?.perfil==='administrador'}>
        <Stack.Screen name="admin/index"/>
        <Stack.Screen name="admin/configuracoes"/>
        <Stack.Screen name="admin/relatorio"/>
      </Stack.Protected>
    </Stack.Protected>
    <Stack.Protected guard={!estaLogado}><Stack.Screen name="(auth)"/></Stack.Protected>
  </Stack>;
}
export default function RootLayout() {
  const [fontes, erroFontes] = useFonts({Manrope_400Regular, Manrope_500Medium, Manrope_600SemiBold, Manrope_700Bold, SpaceGrotesk_400Regular, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold});
  return <FontesProntas.Provider value={fontes && !erroFontes}><SafeAreaProvider><FocoWeb/><SessaoProvider><Rotas/></SessaoProvider></SafeAreaProvider></FontesProntas.Provider>;
}
