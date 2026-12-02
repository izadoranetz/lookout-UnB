import { requisitar } from './http';
import type { AreaAdmin, TipoOcorrenciaAdmin } from './configuracoesAdmin';
export type Posicao = { latitude:number; longitude:number };
export type Status = 'aberta'|'em_andamento'|'resolvido';
export type Voto = 'confirmar'|'negar';
export type Anexo = { mime:string; base64:string; tamanho?:number };
export interface Ocorrencia {
  id:string; tipo:string; tipoId?:string; descricao:string; latitude:number|null; longitude:number|null;
  criadaEm:string; status:Status; statusAtualizadoEm?:string; areaId?:string; nomeUsuario?:string|null;
  meu?:boolean; anexo?:{mime:string;tamanho:number}|null; confirmacoes?:number; negacoes?:number; meuVoto?:Voto|null;
}
export interface Configuracoes { tipos:TipoOcorrenciaAdmin[]; areas:AreaAdmin[] }
export interface Preferencias { types:string[]; center:{lat:number;lng:number}; radiusKm:number }
export interface Notificacao { id:string; occurrenceId:string; title:string; body:string; createdAt:string; kind:string; read:boolean }
export const rotuloStatus: Record<Status,string> = {aberta:'Aberta',em_andamento:'Em andamento',resolvido:'Resolvida'};
export const configuracoes = () => requisitar<Configuracoes>('/configuracoes');
export const listarOcorrencias = (escopo:'mapa'|'minhas'|'todos'='mapa',areaId?:string,tipoId?:string) => requisitar<Ocorrencia[]>(`/ocorrencias?escopo=${escopo}${areaId?`&areaId=${encodeURIComponent(areaId)}`:''}${tipoId?`&tipoId=${encodeURIComponent(tipoId)}`:''}`);
export const criarOcorrencia = (dados:{tipo:string;descricao:string;latitude:number;longitude:number;anexo?:Anexo}) => requisitar<Ocorrencia>('/ocorrencias','POST',dados);
export const detalhe = (id:string) => requisitar<Ocorrencia>(`/ocorrencias/${encodeURIComponent(id)}`);
export const lerAnexo = (id:string) => requisitar<Anexo>(`/ocorrencias/${encodeURIComponent(id)}/anexo`);
export const votar = (id:string,valor:Voto) => requisitar<Ocorrencia>(`/ocorrencias/${encodeURIComponent(id)}/voto`,'PUT',{valor});
export const excluir = (id:string) => requisitar<void>(`/ocorrencias/${encodeURIComponent(id)}`,'DELETE');
export const consultarAcompanhamento = (id:string) => requisitar<{following:boolean}>(`/occurrences/${encodeURIComponent(id)}/follow`);
export const acompanhar = (id:string,seguir:boolean) => requisitar<{following:boolean}>(`/occurrences/${encodeURIComponent(id)}/follow`,seguir?'POST':'DELETE');
export const acompanhadas = () => requisitar<{occurrences:Ocorrencia[]}>('/me/follows');
export const notificacoes = () => requisitar<{notifications:Notificacao[]}>('/me/notifications');
export const preferencias = () => requisitar<{preferences:Preferencias|null}>('/me/notification-preferences');
export const salvarPreferencias = (dados:Preferencias) => requisitar<{preferences:Preferencias}>('/me/notification-preferences','PUT',dados);
export const removerPreferencias = () => requisitar<void>('/me/notification-preferences','DELETE');
