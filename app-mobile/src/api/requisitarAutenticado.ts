import { obterUrlApi } from "./url";

type OpcoesRequisicao = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};

export class ErroRequisicaoAutenticada extends Error {
  constructor(
    mensagem: string,
    public readonly status: number | null = null,
  ) {
    super(mensagem);
    this.name = "ErroRequisicaoAutenticada";
  }
}

export async function requisitarAutenticado<T>(
  rota: string,
  token: string | null,
  opcoes: OpcoesRequisicao = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...opcoes.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (opcoes.body !== undefined && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  let resposta: Response;
  try {
    const url = `${obterUrlApi()}${rota}`;
    if (
      token === null &&
      opcoes.method === undefined &&
      opcoes.body === undefined &&
      opcoes.headers === undefined
    ) {
      resposta = await fetch(url);
    } else {
      resposta = await fetch(url, {
        method: opcoes.method ?? "GET",
        headers,
        body: opcoes.body,
      });
    }
  } catch {
    throw new ErroRequisicaoAutenticada(
      "Não foi possível conectar ao servidor.",
    );
  }

  let dados: unknown = null;
  try {
    dados = await resposta.json();
  } catch {
    if (resposta.ok) {
      throw new ErroRequisicaoAutenticada(
        "O servidor retornou uma resposta inválida.",
        resposta.status,
      );
    }
  }

  if (!resposta.ok) {
    const mensagem =
      typeof dados === "object" &&
      dados !== null &&
      "error" in dados &&
      typeof dados.error === "string"
        ? dados.error
        : "Não foi possível realizar a operação.";
    throw new ErroRequisicaoAutenticada(mensagem, resposta.status);
  }

  return dados as T;
}
