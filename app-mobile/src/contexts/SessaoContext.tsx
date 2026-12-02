import { createContext, useContext, useState, ReactNode } from 'react';
import type { UsuarioSessao } from '../api/autenticacaoApi';

interface SessaoContextoTipo {
    estaLogado: boolean;
    token: string | null;
    usuario: UsuarioSessao | null;
    entrar: (token: string, usuario: UsuarioSessao) => void;
    sair: () => void;
}

const SessaoContext = createContext<SessaoContextoTipo | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
    const [token, setToken] = useState<string | null>(null);
    const [usuario, setUsuario] = useState<UsuarioSessao | null>(null);

    function entrar(novoToken: string, novoUsuario: UsuarioSessao) {
        setToken(novoToken);
        setUsuario(novoUsuario);
    }

    function sair() {
        setToken(null);
        setUsuario(null);
    }

    return (
        <SessaoContext.Provider
            value={{ estaLogado: token !== null, token, usuario, entrar, sair }}
        >
            {children}
        </SessaoContext.Provider>
    );
}

export function useSessao() {
    const ctx = useContext(SessaoContext);
    if (!ctx) throw new Error('useSessao deve ser usado dentro de SessaoProvider');
    return ctx;
}

export function useTokenSessao() {
    return useContext(SessaoContext)?.token ?? null;
}