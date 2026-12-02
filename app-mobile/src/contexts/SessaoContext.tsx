import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { UsuarioSessao } from '../api/autenticacaoApi';
import { configurarSessao } from '../api/sessaoRuntime';
import { requisitar } from '../api/http';
import { ler, gravar, remover } from '../lib/armazenamento';
interface SessaoContextoTipo {
  estaLogado: boolean; carregando: boolean; token: string | null; usuario: UsuarioSessao | null;
  entrar: (token: string, usuario: UsuarioSessao) => void; sair: () => Promise<void>;
}
const SessaoContext = createContext<SessaoContextoTipo | null>(null);
const CHAVE = 'lookout.session.v1';
export function SessaoProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [usuario, setUsuario] = useState<UsuarioSessao | null>(null);
  const [carregando,setCarregando] = useState(true);
  const atual = useRef<string|null>(null);
  const limpar = useCallback(() => {
    atual.current = null; configurarSessao(null,null); setToken(null); setUsuario(null);
    void remover(CHAVE).catch(()=>{});
  },[]);
  const entrar = useCallback((novoToken: string, novoUsuario: UsuarioSessao) => {
    atual.current = novoToken; configurarSessao(novoToken,limpar); setToken(novoToken); setUsuario(novoUsuario);
    void gravar(CHAVE,novoToken).catch(()=>{});
  },[limpar]);
  useEffect(()=>{
    let ativo = true;
    (async()=>{
      try {
        const salvo = await ler(CHAVE);
        if(salvo && ativo) {
          const resposta = await requisitar<{usuario:UsuarioSessao}>('/auth/me','GET',undefined,salvo);
          if(ativo) entrar(salvo,resposta.usuario);
        }
      } catch { if(ativo) limpar(); }
      finally { if(ativo) setCarregando(false); }
    })();
    return ()=>{ ativo=false; configurarSessao(null,null); };
  },[entrar,limpar]);
  async function sair() {
    const t = atual.current;
    if(!t) return limpar();
    try {
      const push = await ler('lookout.push.v1');
      if(push) await requisitar('/me/push-token','DELETE',{token:push},t).catch(()=>{});
      await requisitar('/auth/logout','POST',undefined,t);
    } finally { limpar(); await remover('lookout.push.v1').catch(()=>{}); }
  }
  return <SessaoContext.Provider value={{estaLogado:!!token,carregando,token,usuario,entrar,sair}}>{children}</SessaoContext.Provider>;
}
export function useSessao() {
  const ctx = useContext(SessaoContext);
  if (!ctx) throw new Error('useSessao deve ser usado dentro de SessaoProvider');
  return ctx;
}
