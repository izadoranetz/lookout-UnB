
import React from "react";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react-native";

import TelaAdministrativa from
  "../../src/components/admin/TelaAdministrativa";

import {
  usePainelAdmin,
} from "../../src/hooks/admin/usePainelAdmin";

import type {
  EstadoPainelAdmin,
} from "../../src/hooks/admin/usePainelAdmin";

jest.mock(
  "../../src/hooks/admin/usePainelAdmin",
  () => ({
    usePainelAdmin: jest.fn(),
  })
);

const hookMock = jest.mocked(usePainelAdmin);

function ambiente(
  alteracoes: Partial<EstadoPainelAdmin> = {}
): EstadoPainelAdmin {
  return {
    ocorrencias: [
      {
        id: "1",
        tipo: "Infraestrutura",
        descricao: "Buraco na calçada",
        status: "aberta",
      },
    ],

    contagem: {
      aberta: 1,
      em_andamento: 0,
      resolvido: 0,
    },

    filtro: "todos",
    carregando: false,
    erro: null,
    erroAlteracao: null,
    alterandoId: null,

    onFiltrar: jest.fn(),
    onRecarregar: jest.fn(),
    onAlterarStatus: jest.fn(async () => {}),

    ...alteracoes,
  };
}

beforeEach(() => {
  hookMock.mockReset();
});

describe("US8: integração da tela administrativa", () => {
  test("utiliza o token recebido e apresenta os dados do hook", async () => {
    hookMock.mockReturnValue(ambiente());

    await render(
      <TelaAdministrativa token="token-teste" />
    );

    expect(hookMock).toHaveBeenCalledWith(
      "token-teste"
    );

    expect(
      screen.getByText("Painel administrativo")
    ).toBeTruthy();

    expect(
      screen.getByText("Buraco na calçada")
    ).toBeTruthy();
  });

  test("solicita confirmação antes de alterar o status", async () => {
    const estado = ambiente();

    hookMock.mockReturnValue(estado);

    await render(
      <TelaAdministrativa token="token-teste" />
    );

    await fireEvent.press(
      screen.getByTestId("status-1-resolvido")
    );

    expect(
      estado.onAlterarStatus
    ).not.toHaveBeenCalled();

    expect(
      screen.getByText(
        "Confirmar alteração de status"
      )
    ).toBeTruthy();
  });

  test("permite cancelar sem alterar a ocorrência", async () => {
    const estado = ambiente();

    hookMock.mockReturnValue(estado);

    await render(
      <TelaAdministrativa token="token-teste" />
    );

    await fireEvent.press(
      screen.getByTestId("status-1-resolvido")
    );

    await fireEvent.press(
      screen.getByTestId("cancelar-alteracao")
    );

    expect(
      estado.onAlterarStatus
    ).not.toHaveBeenCalled();

    expect(
      screen.queryByText(
        "Confirmar alteração de status"
      )
    ).toBeNull();
  });

  test("altera o status somente após confirmação", async () => {
    const estado = ambiente();

    hookMock.mockReturnValue(estado);

    await render(
      <TelaAdministrativa token="token-teste" />
    );

    await fireEvent.press(
      screen.getByTestId("status-1-resolvido")
    );

    await fireEvent.press(
      screen.getByTestId("confirmar-alteracao")
    );

    expect(
      estado.onAlterarStatus
    ).toHaveBeenCalledTimes(1);

    expect(
      estado.onAlterarStatus
    ).toHaveBeenCalledWith(
      "1",
      "resolvido"
    );

    expect(
      screen.queryByText(
        "Confirmar alteração de status"
      )
    ).toBeNull();
  });

  test("apresenta erro de alteração sem ocultar o dashboard", async () => {
    hookMock.mockReturnValue(
      ambiente({
        erroAlteracao:
          "Não foi possível alterar o status.",
      })
    );

    await render(
      <TelaAdministrativa token="token-teste" />
    );

    expect(
      screen.getByText(
        "Não foi possível alterar o status."
      )
    ).toBeTruthy();

    expect(
      screen.getByText("Buraco na calçada")
    ).toBeTruthy();
  });

  test("impede nova alteração enquanto uma atualização está em andamento", async () => {
    const estado = ambiente({
      alterandoId: "1",
    });

    hookMock.mockReturnValue(estado);

    await render(
      <TelaAdministrativa token="token-teste" />
    );

    await fireEvent.press(
      screen.getByTestId("status-1-resolvido")
    );

    expect(
      estado.onAlterarStatus
    ).not.toHaveBeenCalled();

    expect(
      screen.queryByText(
        "Confirmar alteração de status"
      )
    ).toBeNull();

    expect(
      screen.getByText("Atualizando ocorrência...")
    ).toBeTruthy();
  });
});
