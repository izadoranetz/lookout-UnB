import * as ImagePicker from 'expo-image-picker';
import type { Anexo } from '../api/ocorrencias';
const LIMITE=10*1024*1024;
export async function selecionarMidia(camera=false):Promise<Anexo|null>{
  const opcoes:ImagePicker.ImagePickerOptions={mediaTypes:camera?['images']:['images','videos'],quality:.65,base64:false,allowsMultipleSelection:false};
  const r=camera?await ImagePicker.launchCameraAsync(opcoes):await ImagePicker.launchImageLibraryAsync(opcoes);
  if(r.canceled)return null;const a=r.assets[0];if(!a)return null;
  const blob=a.file||await (await fetch(a.uri)).blob();if(blob.size>LIMITE)throw new Error('Selecione um arquivo de até 10 MB.');
  const base64=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Não foi possível ler o anexo.'));reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(blob);});
  return {base64,mime:blob.type||a.mimeType||'image/jpeg'};
}
