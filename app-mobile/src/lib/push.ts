import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { requisitar } from '../api/http';
import { gravar } from './armazenamento';
export async function ativarPush(){
  if(Constants.executionEnvironment==='storeClient')throw new Error('O envio de push remoto exige um build de desenvolvimento com credenciais Expo/EAS. As notificações dentro do app já funcionam no Expo Go.');
  const projeto=Constants.easConfig?.projectId||Constants.expoConfig?.extra?.eas?.projectId;
  if(!projeto)throw new Error('Configure o projectId do EAS para ativar notificações push. A caixa de notificações continua disponível.');
  const Notifications=await import('expo-notifications');
  if(Platform.OS==='android')await Notifications.setNotificationChannelAsync('default',{name:'Ocorrências',importance:Notifications.AndroidImportance.DEFAULT});
  let p=await Notifications.getPermissionsAsync();if(!p.granted)p=await Notifications.requestPermissionsAsync();if(!p.granted)throw new Error('Permissão de notificações não concedida.');
  const {data:token}=await Notifications.getExpoPushTokenAsync({projectId:projeto});await requisitar('/me/push-token','POST',{token});await gravar('lookout.push.v1',token);
}
