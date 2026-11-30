
import type {
  ContagemStatus,
  OcorrenciaAdmin,
  StatusOcorrencia,
  FiltroStatus,
} from "../components/admin/PainelAdministrativo";

export interface RespostaPainelAdmin {
  contagem: ContagemStatus;
  ocorrencias: OcorrenciaAdmin[];
}

export interface RespostaAlteracaoStatus {
  alterada: boolean;
  ocorrencia: OcorrenciaAdmin;
}

export class ErroApiAdmin extends Error {
  constructor(
    mensagem: string,
    public readonly statusCode: number | null = null
  ) {
    super(mensagem);
    this.name = "ErroApiAdmin";
  }
}

export async function consultarPainelAdmin(
  _token: string,
  _filtro: FiltroStatus = "todos"
): Promise<RespostaPainelAdmin> {
  throw new Error("Não implementado");
}

export async function atualizarStatusAdmin(
  _token: string,
  _id: string,
  _status: StatusOcorrencia
): Promise<RespostaAlteracaoStatus> {
  throw new Error("Não implementado");
}
