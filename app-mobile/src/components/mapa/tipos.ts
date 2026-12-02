import type { Ocorrencia, Posicao } from '../../api/ocorrencias';
import type { AreaAdmin } from '../../api/configuracoesAdmin';
export type MapaProps = { centro:Posicao; recentrar?:number; usuario:Posicao|null; ocorrencias:Ocorrencia[]; areas:AreaAdmin[]; onSelecionar:(id:string)=>void };
