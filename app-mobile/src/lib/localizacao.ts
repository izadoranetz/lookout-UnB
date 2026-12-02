import * as Location from 'expo-location';
import type { Posicao } from '../api/ocorrencias';
export const CAMPUS:Posicao = {latitude:-15.76,longitude:-47.87};
export async function obterLocalizacao():Promise<Posicao> {
  const permissao=await Location.requestForegroundPermissionsAsync();
  if(permissao.status!=='granted') throw new Error('Permita o acesso à localização nas configurações do aparelho.');
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const resultado=await Promise.race([Location.getCurrentPositionAsync({accuracy:Location.Accuracy.Balanced}),new Promise<never>((_,reject)=>{timer=setTimeout(()=>reject(new Error('Não foi possível obter o GPS. Tente novamente em local aberto.')),20000);})]);
    const {latitude,longitude}=resultado.coords;
    return {latitude,longitude};
  } finally {if(timer)clearTimeout(timer);}
}
