
import { requisitarAdmin } from "./admin";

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

// Tipos de ocorrência

export async function listarTiposAdmin(
  token: string
): Promise<TipoOcorrenciaAdmin[]> {
  return requisitarAdmin<TipoOcorrenciaAdmin[]>(
    "/admin/tipos",
    token
  );
}

export async function criarTipoAdmin(
  token: string,
  dados: DadosTipoAdmin
): Promise<TipoOcorrenciaAdmin> {
  return requisitarAdmin<TipoOcorrenciaAdmin>(
    "/admin/tipos",
    token,
    "POST",
    dados
  );
}

export async function editarTipoAdmin(
  token: string,
  id: string,
  dados: DadosTipoAdmin
): Promise<TipoOcorrenciaAdmin> {
  return requisitarAdmin<TipoOcorrenciaAdmin>(
    `/admin/tipos/${encodeURIComponent(id)}`,
    token,
    "PATCH",
    dados
  );
}

export async function desativarTipoAdmin(
  token: string,
  id: string
): Promise<TipoOcorrenciaAdmin> {
  return requisitarAdmin<TipoOcorrenciaAdmin>(
    `/admin/tipos/${encodeURIComponent(id)}`,
    token,
    "DELETE"
  );
}

// Áreas de atuação

export async function listarAreasAdmin(
  token: string
): Promise<AreaAdmin[]> {
  return requisitarAdmin<AreaAdmin[]>(
    "/admin/areas",
    token
  );
}

export async function criarAreaAdmin(
  token: string,
  dados: DadosAreaAdmin
): Promise<AreaAdmin> {
  return requisitarAdmin<AreaAdmin>(
    "/admin/areas",
    token,
    "POST",
    dados
  );
}

export async function editarAreaAdmin(
  token: string,
  id: string,
  dados: DadosAreaAdmin
): Promise<AreaAdmin> {
  return requisitarAdmin<AreaAdmin>(
    `/admin/areas/${encodeURIComponent(id)}`,
    token,
    "PATCH",
    dados
  );
}

export async function removerAreaAdmin(
  token: string,
  id: string
): Promise<AreaAdmin> {
  return requisitarAdmin<AreaAdmin>(
    `/admin/areas/${encodeURIComponent(id)}`,
    token,
    "DELETE"
  );
}
