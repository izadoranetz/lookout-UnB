import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
export function mensagemErro(erro:unknown) { return erro instanceof Error ? erro.message : 'Não foi possível concluir a operação.'; }
export function useRecurso<T>(buscar:()=>Promise<T>) {
  const [dados,setDados]=useState<T|null>(null);
  const [carregando,setCarregando]=useState(true);
  const [erro,setErro]=useState<string|null>(null);
  const sequencia=useRef(0);
  const recarregar=useCallback(async()=>{
    const id=++sequencia.current; setCarregando(true);setErro(null);
    try {const r=await buscar();if(id===sequencia.current)setDados(r);}
    catch(e){if(id===sequencia.current)setErro(mensagemErro(e));}
    finally{if(id===sequencia.current)setCarregando(false);}
  },[buscar]);
  useFocusEffect(useCallback(()=>{void recarregar();return()=>{sequencia.current++;};},[recarregar]));
  return {dados,setDados,carregando,erro,recarregar};
}
