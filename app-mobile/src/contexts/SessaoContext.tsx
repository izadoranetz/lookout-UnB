import { createContext, useContext, useState, ReactNode } from 'react';

interface SessaoContextoTipo {
    estaLogado: boolean;
    entrar: () => void;
    sair: () => void;
}

const SessaoContext = createContext<SessaoContextoTipo | null>(null);

export function SessaoProvider({ children }: { children: ReactNode }) {
    const [estaLogado, setEstaLogado] = useState(false);

    return (
        <SessaoContext.Provider
            value={{
                estaLogado,
                entrar: () => setEstaLogado(true),
                sair: () => setEstaLogado(false),
            }}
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