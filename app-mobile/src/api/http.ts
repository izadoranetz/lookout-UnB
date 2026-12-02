import { obterUrlApi } from './url';
import { tokenAtual, invalidarSessao } from './sessaoRuntime';
export class FalhaApi extends Error {
  constructor(message: string, public readonly status?: number) { super(message); this.name = 'FalhaApi'; }
}
export async function fetchComPrazo(url: string, opcoes?: RequestInit, tempo = 20000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), tempo);
  try { return await fetch(url, { ...opcoes, signal: controller.signal }); }
  catch { throw new FalhaApi('Não foi possível conectar à API. Confira a rede e tente novamente.'); }
  finally { clearTimeout(timer); }
}
export async function requisitar<T>(rota: string, metodo = 'GET', dados?: unknown, token: string | null = tokenAtual()): Promise<T> {
  const headers: Record<string,string> = { Accept: 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (dados !== undefined) headers['Content-Type'] = 'application/json';
  const resposta = await fetchComPrazo(`${obterUrlApi()}${rota}`, { method: metodo, headers, ...(dados === undefined ? {} : { body: JSON.stringify(dados) }) }, dados ? 45000 : 20000);
  if (resposta.status === 204) return undefined as T;
  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    if (resposta.status === 401) invalidarSessao(token);
    throw new FalhaApi(corpo?.error || corpo?.erro || `Não foi possível concluir a operação (${resposta.status}).`, resposta.status);
  }
  if (corpo === null) throw new FalhaApi('Resposta inválida da API.');
  return corpo as T;
}
