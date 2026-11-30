
import React from "react";

import {
  render,
  screen,
  fireEvent,
} from "@testing-library/react-native";

import TelaPainelAdmin from
  "../../src/components/admin/TelaPainelAdmin";

import TelaAdministrativa from
  "../../src/components/admin/TelaAdministrativa";

jest.mock(
  "../../src/components/admin/TelaAdministrativa",
  () => ({
    __esModule: true,
    default: jest.fn(() => null),
  })
);

const telaMock = jest.mocked(
  TelaAdministrativa
);

beforeEach(() => {
  jest.clearAllMocks();
});

describe("Navegação administrativa", () => {
  test("encaminha a sessão para o painel administrativo", async () => {
    await render(
      <TelaPainelAdmin
        token="token-teste"
        onAbrirConfiguracoes={jest.fn()}
      />
    );

    expect(telaMock).toHaveBeenCalled();

    expect(
      telaMock.mock.calls[0][0]
    ).toEqual({
      token: "token-teste",
    });
  });

  test("permite acessar o gerenciamento de tipos e áreas", async () => {
    const onAbrirConfiguracoes = jest.fn();

    await render(
      <TelaPainelAdmin
        token="token-teste"
        onAbrirConfiguracoes={
          onAbrirConfiguracoes
        }
      />
    );

    await fireEvent.press(
      screen.getByTestId(
        "abrir-configuracoes"
      )
    );

    expect(
      onAbrirConfiguracoes
    ).toHaveBeenCalledTimes(1);
  });
});
