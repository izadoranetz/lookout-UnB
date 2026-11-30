
import {
  renderHook,
  act,
  waitFor,
} from "@testing-library/react-native";

import {
  consultarPainelAdmin,
  atualizarStatusAdmin,
} from "../../src/api/admin";

import type {
  RespostaPainelAdmin,
} from "../../src/api/admin";

import {
  usePainelAdmin,
} from "../../src/hooks/admin/usePainelAdmin";

jest.mock("../../src/api/admin", () => ({
  consultarPainelAdmin: jest.fn(),
  atualizarStatusAdmin: jest.fn(),
}));

const consultarMock = jest.mocked(
  consultarPainelAdmin
);

const atualizarMock = jest.mocked(
  atualizarStatusAdmin
);

const painel: RespostaPainelAdmin = {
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

const painelAtualizado: RespostaPainelAdmin = {
  contagem: {
    aberta: 0,
    em_andamento: 0,
    resolvido: 1,
  },

  ocorrencias: [
    {
      ...painel.ocorrencias[0],
      status: "resolvido",
    },
  ],
};

beforeEach(() => {
  consultarMock.mockReset();
  atualizarMock.mockReset();

  consultarMock.mockResolvedValue(painel);

  atualizarMock.mockResolvedValue({
    alterada: true,
    ocorrencia: painelAtualizado.ocorrencias[0],
  });
});

describe("US8: hook do painel administrativo", () => {
  test("carrega as ocorrências e os contadores", async () => {
    const { result } = await renderHook(
      () => usePainelAdmin("token-teste")
    );

    await waitFor(() => {
      expect(
        result.current.ocorrencias
      ).toEqual(painel.ocorrencias);

      expect(
        result.current.contagem
      ).toEqual(painel.contagem);
    });

    expect(consultarMock).toHaveBeenCalledWith(
      "token-teste",
      "todos"
    );

    expect(
      result.current.carregando
    ).toBe(false);
  });

  test("consulta novamente ao alterar o filtro", async () => {
    const { result } = await renderHook(
      () => usePainelAdmin("token-teste")
    );

    await waitFor(() => {
      expect(
        result.current.ocorrencias
      ).toEqual(painel.ocorrencias);
    });

    await act(async () => {
      result.current.onFiltrar("resolvido");
    });

    await waitFor(() => {
      expect(consultarMock).toHaveBeenLastCalledWith(
        "token-teste",
        "resolvido"
      );

      expect(
        result.current.filtro
      ).toBe("resolvido");
    });
  });

  test("permite recarregar o dashboard", async () => {
    const { result } = await renderHook(
      () => usePainelAdmin("token-teste")
    );

    await waitFor(() => {
      expect(
        result.current.ocorrencias
      ).toEqual(painel.ocorrencias);
    });

    await act(async () => {
      result.current.onRecarregar();
    });

    await waitFor(() => {
      expect(
        consultarMock
      ).toHaveBeenCalledTimes(2);
    });
  });

  test("atualiza ocorrências e contadores após alteração de status", async () => {
    consultarMock
      .mockResolvedValueOnce(painel)
      .mockResolvedValueOnce(painelAtualizado);

    const { result } = await renderHook(
      () => usePainelAdmin("token-teste")
    );

    await waitFor(() => {
      expect(
        result.current.ocorrencias
      ).toEqual(painel.ocorrencias);
    });

    await act(async () => {
      await result.current.onAlterarStatus(
        "1",
        "resolvido"
      );
    });

    expect(atualizarMock).toHaveBeenCalledWith(
      "token-teste",
      "1",
      "resolvido"
    );

    await waitFor(() => {
      expect(
        result.current.ocorrencias
      ).toEqual(painelAtualizado.ocorrencias);

      expect(
        result.current.contagem
      ).toEqual(painelAtualizado.contagem);
    });
  });

  test("apresenta erro de consulta e permite recuperar", async () => {
    consultarMock.mockRejectedValueOnce(
      new Error("Erro ao carregar ocorrências.")
    );

    const { result } = await renderHook(
      () => usePainelAdmin("token-teste")
    );

    await waitFor(() => {
      expect(result.current.erro).toBe(
        "Erro ao carregar ocorrências."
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
        result.current.ocorrencias
      ).toEqual(painel.ocorrencias);
    });
  });

  test("preserva os dados quando a alteração de status falha", async () => {
    atualizarMock.mockRejectedValueOnce(
      new Error("Transição de status não permitida")
    );

    const { result } = await renderHook(
      () => usePainelAdmin("token-teste")
    );

    await waitFor(() => {
      expect(
        result.current.ocorrencias
      ).toEqual(painel.ocorrencias);
    });

    await act(async () => {
      await result.current.onAlterarStatus(
        "1",
        "resolvido"
      );
    });

    expect(result.current.erroAlteracao).toBe(
      "Transição de status não permitida"
    );

    expect(
      result.current.ocorrencias
    ).toEqual(painel.ocorrencias);

    expect(
      result.current.contagem
    ).toEqual(painel.contagem);

    expect(
      result.current.alterandoId
    ).toBeNull();
  });
});
