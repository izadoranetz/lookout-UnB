
export type StatusOcorrencia =
  | 'aberta'
  | 'em_andamento'
  | 'resolvido';

export type FiltroStatus =
  | 'todos'
  | StatusOcorrencia;

export interface OcorrenciaAdmin {
  id: string;
  tipo: string;
  descricao: string;
  status: StatusOcorrencia;
  statusAtualizadoEm?: string;
}

export interface ContagemStatus {
  aberta: number;
  em_andamento: number;
  resolvido: number;
}

export interface PainelAdministrativoProps {
  ocorrencias: OcorrenciaAdmin[];
  contagem: ContagemStatus;
  filtro: FiltroStatus;
  carregando?: boolean;
  erro?: string | null;
  onFiltrar: (filtro: FiltroStatus) => void;
  onAlterarStatus: (
    id: string,
    status: StatusOcorrencia
  ) => void;
  onRecarregar: () => void;
}

export default function PainelAdministrativo(
  _props: PainelAdministrativoProps
) {
  return null;
}
