// Ponte entre clientes HTTP e o contexto, sem depender de hooks React.
let atual: string | null = null;
let expirou: (() => void) | null = null;
export function configurarSessao(token: string | null, aoExpirar: (() => void) | null) { atual = token; expirou = aoExpirar; }
export function tokenAtual() { return atual; }
export function invalidarSessao(token: string | null) { if (token && token === atual) expirou?.(); }
