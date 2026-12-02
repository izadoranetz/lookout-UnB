
import { obterUrlApi } from "./url";
import { invalidarSessao, tokenAtual } from "./sessaoRuntime";
import { fetchComPrazo } from "./http";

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

export async function requisitarAdmin<T>(
  rota: string,
  token: string,
  metodo: string = "GET",
  dados?: unknown
): Promise<T> {
  if (!token.trim()) {
    throw new ErroApiAdmin(
      "Sessão inválida ou expirada.",
      401
    );
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };

  const opcoes: RequestInit = {
    method: metodo,
    headers,
  };

  if (dados !== undefined) {
    headers["Content-Type"] = "application/json";
    opcoes.body = JSON.stringify(dados);
  }

  let resposta: Response;

  try {
    const url = `${obterUrlApi()}${rota}`;
    resposta = tokenAtual() ? await fetchComPrazo(url, opcoes) : await fetch(url, opcoes);
  } catch {
    throw new ErroApiAdmin(
      "Não foi possível conectar ao servidor."
    );
  }

  if (resposta.status === 401) {
    invalidarSessao(token);
    throw new ErroApiAdmin(
      "Sessão inválida ou expirada.",
      401
    );
  }

  if (resposta.status === 403) {
    throw new ErroApiAdmin(
      "Acesso negado.",
      403
    );
  }

  if (resposta.status >= 500) {
    throw new ErroApiAdmin(
      "Erro interno do servidor.",
      resposta.status
    );
  }

  if (!resposta.ok) {
    let mensagem =
      "Não foi possível realizar a operação.";

    try {
      const corpo = await resposta.json();

      if (
        typeof corpo?.erro === "string" &&
        corpo.erro.trim()
      ) {
        mensagem = corpo.erro;
      }
    } catch {
      // Mantém a mensagem padrão.
    }

    throw new ErroApiAdmin(
      mensagem,
      resposta.status
    );
  }

  try {
    return await resposta.json() as T;
  } catch {
    throw new ErroApiAdmin(
      "Resposta inválida do servidor.",
      resposta.status
    );
  }
}

export async function consultarPainelAdmin(
  token: string,
  filtro: FiltroStatus = "todos"
): Promise<RespostaPainelAdmin> {
  const parametros =
    filtro === "todos"
      ? ""
      : `?status=${encodeURIComponent(filtro)}`;

  return requisitarAdmin<RespostaPainelAdmin>(
    `/admin/dashboard${parametros}`,
    token
  );
}

export async function atualizarStatusAdmin(
  token: string,
  id: string,
  status: StatusOcorrencia
): Promise<RespostaAlteracaoStatus> {
  return requisitarAdmin<RespostaAlteracaoStatus>(
    `/admin/ocorrencias/${encodeURIComponent(id)}/status`,
    token,
    "PATCH",
    { status }
  );
}
