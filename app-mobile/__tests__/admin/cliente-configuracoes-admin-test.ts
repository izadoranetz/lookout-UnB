
import {
  listarTiposAdmin,
  criarTipoAdmin,
  editarTipoAdmin,
  desativarTipoAdmin,
  listarAreasAdmin,
  criarAreaAdmin,
  editarAreaAdmin,
  removerAreaAdmin,
} from "../../src/api/configuracoesAdmin";

jest.mock("../../src/api/url", () => ({
  obterUrlApi: () => "http://localhost:3000",
}));

const fetchOriginal = globalThis.fetch;

const fetchMock = jest.fn<
  Promise<Response>,
  [input: RequestInfo | URL, init?: RequestInit]
>();

const TOKEN = "token-teste";

const tipo = {
  id: "tipo-1",
  nome: "Infraestrutura",
  ativo: true,
};

const dadosArea = {
  nome: "Campus Darcy Ribeiro",
  latitude: -15.763,
  longitude: -47.870,
  raioMetros: 1000,
};

const area = {
  id: "area-1",
  ...dadosArea,
  ativo: true,
};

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

function verificarRequisicao(
  rota: string,
  metodo: string,
  dados?: unknown
) {
  const opcoes: Record<string, unknown> = {
    method: metodo,

    headers: expect.objectContaining({
      Authorization: `Bearer ${TOKEN}`,

      ...(dados !== undefined
        ? {
            "Content-Type": "application/json",
          }
        : {}),
    }),
  };

  if (dados !== undefined) {
    opcoes.body = JSON.stringify(dados);
  }

  expect(fetchMock).toHaveBeenCalledWith(
    `http://localhost:3000${rota}`,
    expect.objectContaining(opcoes)
  );
}

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

afterEach(() => {
  globalThis.fetch = fetchOriginal;
});

describe("US13: cliente HTTP de tipos de ocorrência", () => {
  test("lista os tipos cadastrados", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(200, [tipo])
    );

    const resultado =
      await listarTiposAdmin(TOKEN);

    verificarRequisicao(
      "/admin/tipos",
      "GET"
    );

    expect(resultado).toEqual([tipo]);
  });

  test("cria um novo tipo de ocorrência", async () => {
    const dados = {
      nome: "Infraestrutura",
    };

    fetchMock.mockResolvedValue(
      respostaHttp(201, tipo)
    );

    const resultado =
      await criarTipoAdmin(TOKEN, dados);

    verificarRequisicao(
      "/admin/tipos",
      "POST",
      dados
    );

    expect(resultado).toEqual(tipo);
  });

  test("edita um tipo existente", async () => {
    const dados = {
      nome: "Manutenção",
    };

    const tipoEditado = {
      ...tipo,
      ...dados,
    };

    fetchMock.mockResolvedValue(
      respostaHttp(200, tipoEditado)
    );

    const resultado = await editarTipoAdmin(
      TOKEN,
      tipo.id,
      dados
    );

    verificarRequisicao(
      "/admin/tipos/tipo-1",
      "PATCH",
      dados
    );

    expect(resultado).toEqual(tipoEditado);
  });

  test("desativa um tipo sem excluir seu registro", async () => {
    const tipoDesativado = {
      ...tipo,
      ativo: false,
    };

    fetchMock.mockResolvedValue(
      respostaHttp(200, tipoDesativado)
    );

    const resultado =
      await desativarTipoAdmin(
        TOKEN,
        tipo.id
      );

    verificarRequisicao(
      "/admin/tipos/tipo-1",
      "DELETE"
    );

    expect(resultado).toEqual(tipoDesativado);
    expect(resultado.ativo).toBe(false);
  });
});

describe("US13: cliente HTTP de áreas de atuação", () => {
  test("lista as áreas cadastradas", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(200, [area])
    );

    const resultado =
      await listarAreasAdmin(TOKEN);

    verificarRequisicao(
      "/admin/areas",
      "GET"
    );

    expect(resultado).toEqual([area]);
  });

  test("cria uma nova área de atuação", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(201, area)
    );

    const resultado =
      await criarAreaAdmin(
        TOKEN,
        dadosArea
      );

    verificarRequisicao(
      "/admin/areas",
      "POST",
      dadosArea
    );

    expect(resultado).toEqual(area);
  });

  test("edita uma área existente", async () => {
    const novosDados = {
      ...dadosArea,
      raioMetros: 1500,
    };

    const areaEditada = {
      ...area,
      ...novosDados,
    };

    fetchMock.mockResolvedValue(
      respostaHttp(200, areaEditada)
    );

    const resultado =
      await editarAreaAdmin(
        TOKEN,
        area.id,
        novosDados
      );

    verificarRequisicao(
      "/admin/areas/area-1",
      "PATCH",
      novosDados
    );

    expect(resultado).toEqual(areaEditada);
  });

  test("remove uma área de atuação", async () => {
    const areaRemovida = {
      ...area,
      ativo: false,
    };

    fetchMock.mockResolvedValue(
      respostaHttp(200, areaRemovida)
    );

    const resultado =
      await removerAreaAdmin(
        TOKEN,
        area.id
      );

    verificarRequisicao(
      "/admin/areas/area-1",
      "DELETE"
    );

    expect(resultado).toEqual(areaRemovida);
    expect(resultado.ativo).toBe(false);
  });
});

describe("US13: tratamento de erros do cliente HTTP", () => {
  test("apresenta o erro de nome duplicado", async () => {
    fetchMock.mockResolvedValue(
      respostaHttp(409, {
        erro: "Já existe um tipo com esse nome.",
      })
    );

    await expect(
      criarTipoAdmin(TOKEN, {
        nome: "Infraestrutura",
      })
    ).rejects.toMatchObject({
      statusCode: 409,
      message: "Já existe um tipo com esse nome.",
    });
  });

  test("não envia requisições sem autenticação", async () => {
    await expect(
      listarTiposAdmin("")
    ).rejects.toMatchObject({
      statusCode: 401,
    });

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
