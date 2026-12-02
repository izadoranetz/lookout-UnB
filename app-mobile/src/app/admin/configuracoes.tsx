import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import TelaConfiguracoesAdmin from '../../components/admin/TelaConfiguracoesAdmin';
import { u } from '../../components/fluxos/UI';
import { useSessao } from '../../contexts/SessaoContext';
export default function Configuracoes(){const {token}=useSessao();return <SafeAreaView style={u.tela} edges={['top','bottom']}>{token&&<TelaConfiguracoesAdmin token={token} onVoltar={()=>router.back()}/>}</SafeAreaView>;}
