
import type {
  TipoOcorrenciaAdmin,
  AreaAdmin,
  DadosTipoAdmin,
  DadosAreaAdmin,
} from "../../api/configuracoesAdmin";

export interface EstadoConfiguracoesAdmin {
  tipos: TipoOcorrenciaAdmin[];
  areas: AreaAdmin[];

  carregando: boolean;
  salvando: boolean;

  erro: string | null;
  erroOperacao: string | null;

  onRecarregar: () => void;

  onCriarTipo: (
    dados: DadosTipoAdmin
  ) => Promise<boolean>;

  onEditarTipo: (
    id: string,
    dados: DadosTipoAdmin
  ) => Promise<boolean>;

  onDesativarTipo: (
    id: string
  ) => Promise<boolean>;

  onCriarArea: (
    dados: DadosAreaAdmin
  ) => Promise<boolean>;

  onEditarArea: (
    id: string,
    dados: DadosAreaAdmin
  ) => Promise<boolean>;

  onRemoverArea: (
    id: string
  ) => Promise<boolean>;
}

export function useConfiguracoesAdmin(
  _token: string
): EstadoConfiguracoesAdmin {
  return {
    tipos: [],
    areas: [],

    carregando: false,
    salvando: false,

    erro: null,
    erroOperacao: null,

    onRecarregar: () => {},

    onCriarTipo: async () => false,
    onEditarTipo: async () => false,
    onDesativarTipo: async () => false,

    onCriarArea: async () => false,
    onEditarArea: async () => false,
    onRemoverArea: async () => false,
  };
}
