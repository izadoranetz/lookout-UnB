
import {
  consultarPainelAdmin,
  atualizarStatusAdmin,
} from "../../src/api/admin";

jest.mock("../../src/api/url", () => ({
  obterUrlApi: () => "http://localhost:3000",
}));

const fetchOriginal = globalThis.fetch;

const fetchMock = jest.fn<
  Promise<Response>,
  [input: RequestInfo | URL, init?: RequestInit]
>();

function respostaHttp(
  status: number,
  corpo: unknown = {}
): Response {
  return {
    status,
    ok: status >= 200 && status < 300,
    json: async () => corpo,
  } as Response;
}

const painel = {
  contagem: {
    aberta: 1,
    em_andamento: 0,
    resolvido: 0,
  },

  ocorrencias: [
    {
      id: "1",
      tipo: "Infraestrutura",
      descricao: "Buraco na calçada",
      status: "aberta",
    },
  ],
};

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

afterEach(() => {
  globalThis.fetch = fetchOriginal;
});

describe("US8: cliente HTTP administrativo", () => {
  test("consulta o dashboard com autenticação", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(200, painel)
    );

    const resultado =
      await consultarPainelAdmin("token-teste");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/admin/dashboard",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({
          Authorization: "Bearer token-teste",
        }),
      })
    );

    expect(resultado).toEqual(painel);
  });

  test("envia o filtro de status na consulta", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(200, painel)
    );

    await consultarPainelAdmin(
      "token-teste",
      "resolvido"
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/admin/dashboard?status=resolvido",
      expect.any(Object)
    );
  });

  test("envia atualização de status usando PATCH", async () => {
    const resposta = {
      alterada: true,
      ocorrencia: {
        ...painel.ocorrencias[0],
        status: "resolvido",
      },
    };

    fetchMock.mockResolvedValue(
      respostaHttp(200, resposta)
    );

    const resultado = await atualizarStatusAdmin(
      "token-teste",
      "1",
      "resolvido"
    );

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/admin/ocorrencias/1/status",
      expect.objectContaining({
        method: "PATCH",

        headers: expect.objectContaining({
          Authorization: "Bearer token-teste",
          "Content-Type": "application/json",
        }),

        body: JSON.stringify({
          status: "resolvido",
        }),
      })
    );

    expect(resultado).toEqual(resposta);
  });

  test("trata sessão inválida ou expirada", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(401)
    );

    await expect(
      consultarPainelAdmin("token-expirado")
    ).rejects.toMatchObject({
      statusCode: 401,
      message: "Sessão inválida ou expirada.",
    });
  });

  test("trata acesso negado", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(403)
    );

    await expect(
      consultarPainelAdmin("token-usuario")
    ).rejects.toMatchObject({
      statusCode: 403,
      message: "Acesso negado.",
    });
  });

  test("apresenta mensagem de transição inválida", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(409, {
        erro: "Transição de status não permitida",
      })
    );

    await expect(
      atualizarStatusAdmin(
        "token-teste",
        "1",
        "aberta"
      )
    ).rejects.toMatchObject({
      statusCode: 409,
      message: "Transição de status não permitida",
    });
  });

  test("trata falha interna do servidor", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(500)
    );

    await expect(
      consultarPainelAdmin("token-teste")
    ).rejects.toMatchObject({
      statusCode: 500,
      message: "Erro interno do servidor.",
    });
  });

  test("trata falha de conexão", async () => {
    fetchMock.mockRejectedValue(
      new Error("Network error")
    );

    await expect(
      consultarPainelAdmin("token-teste")
    ).rejects.toMatchObject({
      message: "Não foi possível conectar ao servidor.",
    });
  });

  test("não envia requisição sem token", async () => {
    await expect(
      consultarPainelAdmin("")
    ).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
