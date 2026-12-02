
import {
  renderHook,
  act,
  waitFor,
} from "@testing-library/react-native";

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

import {
  useConfiguracoesAdmin,
} from "../../src/hooks/admin/useConfiguracoesAdmin";

jest.mock(
  "../../src/api/configuracoesAdmin",
  () => ({
    listarTiposAdmin: jest.fn(),
    criarTipoAdmin: jest.fn(),
    editarTipoAdmin: jest.fn(),
    desativarTipoAdmin: jest.fn(),

    listarAreasAdmin: jest.fn(),
    criarAreaAdmin: jest.fn(),
    editarAreaAdmin: jest.fn(),
    removerAreaAdmin: jest.fn(),
  })
);

const listarTiposMock =
  jest.mocked(listarTiposAdmin);

const criarTipoMock =
  jest.mocked(criarTipoAdmin);

const editarTipoMock =
  jest.mocked(editarTipoAdmin);

const desativarTipoMock =
  jest.mocked(desativarTipoAdmin);

const listarAreasMock =
  jest.mocked(listarAreasAdmin);

const criarAreaMock =
  jest.mocked(criarAreaAdmin);

const editarAreaMock =
  jest.mocked(editarAreaAdmin);

const removerAreaMock =
  jest.mocked(removerAreaAdmin);

const TOKEN = "token-teste";

const tipo = {
  id: "tipo-1",
  nome: "Infraestrutura",
  ativo: true,
};

const area = {
  id: "area-1",
  nome: "Campus Darcy Ribeiro",
  latitude: -15.763,
  longitude: -47.870,
  raioMetros: 1000,
  ativo: true,
};

beforeEach(() => {
  jest.resetAllMocks();

  listarTiposMock.mockResolvedValue([tipo]);
  listarAreasMock.mockResolvedValue([area]);
});

async function iniciarHook() {
  const hook = await renderHook(
    () => useConfiguracoesAdmin(TOKEN)
  );

  await waitFor(() => {
    expect(
      hook.result.current.tipos
    ).toEqual([tipo]);

    expect(
      hook.result.current.areas
    ).toEqual([area]);

    expect(
      hook.result.current.carregando
    ).toBe(false);
  });

  return hook;
}

describe("US13: carregamento das configurações", () => {
  test("carrega os tipos e as áreas cadastradas", async () => {
    const { result } = await iniciarHook();

    expect(
      listarTiposMock
    ).toHaveBeenCalledWith(TOKEN);

    expect(
      listarAreasMock
    ).toHaveBeenCalledWith(TOKEN);

    expect(result.current.erro).toBeNull();
  });

  test("permite recuperar uma falha de carregamento", async () => {
    listarTiposMock.mockRejectedValueOnce(
      new Error("Erro ao carregar configurações.")
    );

    const { result } = await renderHook(
      () => useConfiguracoesAdmin(TOKEN)
    );

    await waitFor(() => {
      expect(result.current.erro).toBe(
        "Erro ao carregar configurações."
      );

      expect(
        result.current.carregando
      ).toBe(false);
    });

    await act(async () => {
      result.current.onRecarregar();
    });

    await waitFor(() => {
      expect(result.current.erro).toBeNull();

      expect(
        result.current.tipos
      ).toEqual([tipo]);

      expect(
        result.current.areas
      ).toEqual([area]);
    });
  });
});

describe("US13: gerenciamento de tipos", () => {
  test("cria um tipo e atualiza a listagem", async () => {
    const dados = {
      nome: "Segurança",
    };

    const novoTipo = {
      id: "tipo-2",
      ...dados,
      ativo: true,
    };

    criarTipoMock.mockResolvedValue(
      novoTipo
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onCriarTipo(
          dados
        )
      ).toBe(true);
    });

    expect(
      criarTipoMock
    ).toHaveBeenCalledWith(
      TOKEN,
      dados
    );

    expect(
      result.current.tipos
    ).toEqual([tipo, novoTipo]);
  });

  test("edita um tipo existente", async () => {
    const dados = {
      nome: "Manutenção",
    };

    const tipoEditado = {
      ...tipo,
      ...dados,
    };

    editarTipoMock.mockResolvedValue(
      tipoEditado
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onEditarTipo(
          tipo.id,
          dados
        )
      ).toBe(true);
    });

    expect(
      editarTipoMock
    ).toHaveBeenCalledWith(
      TOKEN,
      tipo.id,
      dados
    );

    expect(
      result.current.tipos
    ).toEqual([tipoEditado]);
  });

  test("desativa um tipo preservando seu registro", async () => {
    const tipoDesativado = {
      ...tipo,
      ativo: false,
    };

    desativarTipoMock.mockResolvedValue(
      tipoDesativado
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onDesativarTipo(
          tipo.id
        )
      ).toBe(true);
    });

    expect(
      desativarTipoMock
    ).toHaveBeenCalledWith(
      TOKEN,
      tipo.id
    );

    expect(
      result.current.tipos
    ).toEqual([tipoDesativado]);
  });
});

describe("US13: gerenciamento de áreas", () => {
  test("cria uma nova área de atuação", async () => {
    const dados = {
      nome: "Campus Gama",
      latitude: -15.989,
      longitude: -48.045,
      raioMetros: 500,
    };

    const novaArea = {
      id: "area-2",
      ...dados,
      ativo: true,
    };

    criarAreaMock.mockResolvedValue(
      novaArea
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onCriarArea(
          dados
        )
      ).toBe(true);
    });

    expect(
      criarAreaMock
    ).toHaveBeenCalledWith(
      TOKEN,
      dados
    );

    expect(
      result.current.areas
    ).toEqual([area, novaArea]);
  });

  test("edita uma área existente", async () => {
    const dados = {
      nome: area.nome,
      latitude: area.latitude,
      longitude: area.longitude,
      raioMetros: 1500,
    };

    const areaEditada = {
      ...area,
      ...dados,
    };

    editarAreaMock.mockResolvedValue(
      areaEditada
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onEditarArea(
          area.id,
          dados
        )
      ).toBe(true);
    });

    expect(
      editarAreaMock
    ).toHaveBeenCalledWith(
      TOKEN,
      area.id,
      dados
    );

    expect(
      result.current.areas
    ).toEqual([areaEditada]);
  });

  test("remove uma área de atuação logicamente", async () => {
    const areaRemovida = {
      ...area,
      ativo: false,
    };

    removerAreaMock.mockResolvedValue(
      areaRemovida
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onRemoverArea(
          area.id
        )
      ).toBe(true);
    });

    expect(
      removerAreaMock
    ).toHaveBeenCalledWith(
      TOKEN,
      area.id
    );

    expect(
      result.current.areas
    ).toEqual([areaRemovida]);
  });
});

describe("US13: tratamento de erros", () => {
  test("preserva os dados quando uma operação falha", async () => {
    criarTipoMock.mockRejectedValue(
      new Error("Já existe um tipo com esse nome.")
    );

    const { result } = await iniciarHook();

    await act(async () => {
      expect(
        await result.current.onCriarTipo({
          nome: "Infraestrutura",
        })
      ).toBe(false);
    });

    expect(
      result.current.erroOperacao
    ).toBe(
      "Já existe um tipo com esse nome."
    );

    expect(
      result.current.tipos
    ).toEqual([tipo]);

    expect(
      result.current.areas
    ).toEqual([area]);

    expect(
      result.current.salvando
    ).toBe(false);
  });
});
