
export interface TipoOcorrenciaAdmin {
  id: string;
  nome: string;
  ativo: boolean;
}

export interface AreaAdmin {
  id: string;
  nome: string;
  latitude: number;
  longitude: number;
  raioMetros: number;
  ativo: boolean;
}

export interface DadosTipoAdmin {
  nome: string;
}

export interface DadosAreaAdmin {
  nome: string;
  latitude: number;
  longitude: number;
  raioMetros: number;
}

export async function listarTiposAdmin(
  _token: string
): Promise<TipoOcorrenciaAdmin[]> {
  throw new Error("Não implementado");
}

export async function criarTipoAdmin(
  _token: string,
  _dados: DadosTipoAdmin
): Promise<TipoOcorrenciaAdmin> {
  throw new Error("Não implementado");
}

export async function editarTipoAdmin(
  _token: string,
  _id: string,
  _dados: DadosTipoAdmin
): Promise<TipoOcorrenciaAdmin> {
  throw new Error("Não implementado");
}

export async function desativarTipoAdmin(
  _token: string,
  _id: string
): Promise<TipoOcorrenciaAdmin> {
  throw new Error("Não implementado");
}

export async function listarAreasAdmin(
  _token: string
): Promise<AreaAdmin[]> {
  throw new Error("Não implementado");
}

export async function criarAreaAdmin(
  _token: string,
  _dados: DadosAreaAdmin
): Promise<AreaAdmin> {
  throw new Error("Não implementado");
}

export async function editarAreaAdmin(
  _token: string,
  _id: string,
  _dados: DadosAreaAdmin
): Promise<AreaAdmin> {
  throw new Error("Não implementado");
}

export async function removerAreaAdmin(
  _token: string,
  _id: string
): Promise<AreaAdmin> {
  throw new Error("Não implementado");
}
