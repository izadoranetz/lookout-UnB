
import type {
  ContagemStatus,
  OcorrenciaAdmin,
  FiltroStatus,
  StatusOcorrencia,
} from "../../components/admin/PainelAdministrativo";

export interface EstadoPainelAdmin {
  ocorrencias: OcorrenciaAdmin[];
  contagem: ContagemStatus;
  filtro: FiltroStatus;
  carregando: boolean;
  erro: string | null;
  erroAlteracao: string | null;
  alterandoId: string | null;

  onFiltrar: (filtro: FiltroStatus) => void;
  onRecarregar: () => void;

  onAlterarStatus: (
    id: string,
    status: StatusOcorrencia
  ) => Promise<void>;
}

export function usePainelAdmin(
  _token: string
): EstadoPainelAdmin {
  return {
    ocorrencias: [],

    contagem: {
      aberta: 0,
      em_andamento: 0,
      resolvido: 0,
    },

    filtro: "todos",
    carregando: false,
    erro: null,
    erroAlteracao: null,
    alterandoId: null,

    onFiltrar: () => {},
    onRecarregar: () => {},
    onAlterarStatus: async () => {},
  };
}
