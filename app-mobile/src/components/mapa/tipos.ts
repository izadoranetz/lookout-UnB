import type { Ocorrencia, Posicao } from '../../api/ocorrencias';
import type { AreaAdmin } from '../../api/configuracoesAdmin';
export type MapaProps = { centro:Posicao; usuario:Posicao|null; ocorrencias:Ocorrencia[]; areas:AreaAdmin[]; onSelecionar:(id:string)=>void };
