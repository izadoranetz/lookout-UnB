
import React from "react";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react-native";

import TelaConfiguracoesAdmin from
  "../../src/components/admin/TelaConfiguracoesAdmin";

import {
  useConfiguracoesAdmin,
} from "../../src/hooks/admin/useConfiguracoesAdmin";

import type {
  EstadoConfiguracoesAdmin,
} from "../../src/hooks/admin/useConfiguracoesAdmin";

jest.mock(
  "../../src/hooks/admin/useConfiguracoesAdmin",
  () => ({
    useConfiguracoesAdmin: jest.fn(),
  })
);

const hookMock = jest.mocked(
  useConfiguracoesAdmin
);

function ambiente(
  alteracoes: Partial<EstadoConfiguracoesAdmin> = {}
): EstadoConfiguracoesAdmin {
  return {
    tipos: [
      {
        id: "tipo-1",
        nome: "Infraestrutura",
        ativo: true,
      },
    ],

    areas: [
      {
        id: "area-1",
        nome: "Campus Darcy Ribeiro",
        latitude: -15.763,
        longitude: -47.870,
        raioMetros: 1000,
        ativo: true,
      },
    ],

    carregando: false,
    salvando: false,

    erro: null,
    erroOperacao: null,

    onRecarregar: jest.fn(),

    onCriarTipo: jest.fn(async () => true),
    onEditarTipo: jest.fn(async () => true),
    onDesativarTipo: jest.fn(async () => true),

    onCriarArea: jest.fn(async () => true),
    onEditarArea: jest.fn(async () => true),
    onRemoverArea: jest.fn(async () => true),

    ...alteracoes,
  };
}

beforeEach(() => {
  hookMock.mockReset();
});

describe("US13: tela de configurações administrativas", () => {
  test("utiliza a sessão recebida e apresenta os tipos inicialmente", async () => {
    hookMock.mockReturnValue(
      ambiente()
    );

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
      />
    );

    expect(hookMock).toHaveBeenCalledWith(
      "token-teste"
    );

    expect(
      screen.getByText("Configurações")
    ).toBeTruthy();

    expect(
      screen.getByText("Infraestrutura")
    ).toBeTruthy();

    expect(
      screen.queryByText("Campus Darcy Ribeiro")
    ).toBeNull();
  });

  test("permite alternar entre tipos e áreas", async () => {
    hookMock.mockReturnValue(
      ambiente()
    );

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
      />
    );

    await fireEvent.press(
      screen.getByTestId("aba-areas")
    );

    expect(
      screen.getByText("Campus Darcy Ribeiro")
    ).toBeTruthy();

    expect(
      screen.queryByText("Infraestrutura")
    ).toBeNull();

    await fireEvent.press(
      screen.getByTestId("aba-tipos")
    );

    expect(
      screen.getByText("Infraestrutura")
    ).toBeTruthy();
  });

  test("apresenta o estado de carregamento", async () => {
    hookMock.mockReturnValue(
      ambiente({
        carregando: true,
      })
    );

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
      />
    );

    expect(
      screen.getByTestId(
        "carregando-configuracoes"
      )
    ).toBeTruthy();

    expect(
      screen.queryByText("Infraestrutura")
    ).toBeNull();
  });

  test("apresenta erro de consulta e permite tentar novamente", async () => {
    const estado = ambiente({
      erro: "Erro ao carregar configurações.",
    });

    hookMock.mockReturnValue(estado);

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
      />
    );

    expect(
      screen.getByText(
        "Erro ao carregar configurações."
      )
    ).toBeTruthy();

    await fireEvent.press(
      screen.getByText("Tentar novamente")
    );

    expect(
      estado.onRecarregar
    ).toHaveBeenCalledTimes(1);
  });

  test("apresenta erro de operação sem ocultar os registros", async () => {
    hookMock.mockReturnValue(
      ambiente({
        erroOperacao:
          "Já existe um tipo com esse nome.",
      })
    );

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
      />
    );

    expect(
      screen.getByText(
        "Já existe um tipo com esse nome."
      )
    ).toBeTruthy();

    expect(
      screen.getByText("Infraestrutura")
    ).toBeTruthy();
  });

  test("impede a troca de aba durante o salvamento", async () => {
    hookMock.mockReturnValue(
      ambiente({
        salvando: true,
      })
    );

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
      />
    );

    expect(
      screen.getByText("Salvando alterações...")
    ).toBeTruthy();

    await fireEvent.press(
      screen.getByTestId("aba-areas")
    );

    expect(
      screen.queryByText("Campus Darcy Ribeiro")
    ).toBeNull();

    expect(
      screen.getByText("Infraestrutura")
    ).toBeTruthy();
  });

  test("permite retornar ao painel administrativo", async () => {
    const onVoltar = jest.fn();

    hookMock.mockReturnValue(
      ambiente()
    );

    await render(
      <TelaConfiguracoesAdmin
        token="token-teste"
        onVoltar={onVoltar}
      />
    );

    await fireEvent.press(
      screen.getByTestId(
        "voltar-configuracoes"
      )
    );

    expect(
      onVoltar
    ).toHaveBeenCalledTimes(1);
  });
});
