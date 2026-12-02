// Apenas a aba atual do navegador. Não se usa localStorage para o token.
export async function ler(chave: string) { return typeof window === 'undefined' ? null : window.sessionStorage.getItem(chave); }
export async function gravar(chave: string, valor: string) { if (typeof window !== 'undefined') window.sessionStorage.setItem(chave, valor); }
export async function remover(chave: string) { if (typeof window !== 'undefined') window.sessionStorage.removeItem(chave); }
