import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import type { Anexo } from '../api/ocorrencias';
const LIMITE=10*1024*1024;
export async function selecionarMidia(camera=false):Promise<Anexo|null>{
  if(camera&&(await ImagePicker.requestCameraPermissionsAsync()).status!=='granted')throw new Error('Permita o acesso à câmera.');
  const opcoes:ImagePicker.ImagePickerOptions={mediaTypes:camera?['images']:['images','videos'],quality:.65,base64:true,allowsMultipleSelection:false};
  const r=camera?await ImagePicker.launchCameraAsync(opcoes):await ImagePicker.launchImageLibraryAsync(opcoes);
  if(r.canceled)return null;const a=r.assets[0];if(!a)return null;
  if(a.fileSize&&a.fileSize>LIMITE)throw new Error('Selecione um arquivo de até 10 MB.');
  const base64=a.base64||await new File(a.uri).base64();
  if(base64.length>Math.ceil(LIMITE/3)*4)throw new Error('Selecione um arquivo de até 10 MB.');
  return {base64,mime:a.base64?'image/jpeg':a.mimeType||(a.type==='video'?'video/mp4':'image/jpeg')};
}
