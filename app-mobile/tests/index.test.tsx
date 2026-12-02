import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import {
  render,
  waitFor,
  userEvent,
} from "@testing-library/react-native";
import * as Location from "expo-location";
import { router } from "expo-router";
import { Alert } from "react-native";

import Mapa from "../src/app";

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
  },
}));

jest.mock("expo-location", () => ({
  PermissionStatus: {
    GRANTED: "granted",
    DENIED: "denied",
    UNDETERMINED: "undetermined",
  },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

jest.mock("react-native-maps", () => ({
  __esModule: true,
  default: "View",
}));

const mockUseSessao = jest.fn();

jest.mock("../src/contexts/SessaoContext", () => ({
  useSessao: () => mockUseSessao(),
}));

const mockFetch = jest.fn<typeof fetch>();

function jsonResponse(body: unknown, ok = true) {
  return {
    ok,
    json: async () => body,
  } as Response;
}

async function openRegistrationForm() {
  const ui = await render(<Mapa />);
  const user = userEvent.setup();

  await ui.findByText("☰");
  await user.press(ui.getByRole("button", { name: "Abrir menu" }));
  await user.press(
    await ui.findByRole("button", { name: "Registrar ocorrência" }),
  );
  await ui.findByText("Nova ocorrência");
  return { ui, user };
}

async function openHistory() {
  const ui = await render(<Mapa />);
  const user = userEvent.setup();

  await ui.findByText("☰");
  await user.press(ui.getByRole("button", { name: "Abrir menu" }));
  await user.press(
    ui.getByRole("button", { name: "Histórico de ocorrências" }),
  );
  return { ui, user };
}

async function openNotifications() {
  const ui = await render(<Mapa />);
  const user = userEvent.setup();

  await ui.findByText("☰");
  await user.press(ui.getByRole("button", { name: "Abrir menu" }));
  await user.press(ui.getByRole("button", { name: "Notificações" }));
  return { ui, user };
}

describe("tela de registro de ocorrências", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSessao.mockReturnValue({
      token: "jwt-teste",
      usuario: {
        id: "usuario-teste",
        nomeUsuario: "usuario",
        email: "usuario@unb.br",
        perfil: "usuario",
      },
      sair: jest.fn(),
    });
    jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        status: Location.PermissionStatus.GRANTED,
        granted: true,
        expires: "never",
        canAskAgain: true,
      });
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
      coords: {
        latitude: -15.8,
        longitude: -48.0,
        altitude: 0,
        accuracy: 5,
        altitudeAccuracy: 5,
        heading: 0,
        speed: 0,
      },
      timestamp: Date.now(),
    });
    mockFetch.mockReset();
    mockFetch.mockResolvedValue(jsonResponse({}));
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: mockFetch,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("valida o tipo e a descrição antes de enviar", async () => {
    const { ui, user } = await openRegistrationForm();

    await user.press(ui.getByRole("button", { name: "Salvar" }));
    expect(Alert.alert).toHaveBeenCalledWith(
      "Selecione o tipo",
      "Escolha o tipo da ocorrência.",
    );

    await user.press(ui.getByRole("button", { name: "Infraestrutura" }));
    await user.type(
      ui.getByPlaceholderText("Descreva a ocorrência"),
      "   ",
    );
    await user.press(ui.getByRole("button", { name: "Salvar" }));

    expect(Alert.alert).toHaveBeenCalledWith(
      "Informe a descrição",
      "Descreva o que aconteceu.",
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("envia os dados da ocorrência e confirma o sucesso", async () => {
    const { ui, user } = await openRegistrationForm();
    await user.press(ui.getByRole("button", { name: "Limpeza" }));
    await user.type(
      ui.getByPlaceholderText("Descreva a ocorrência"),
      "  Lixo acumulado  ",
    );
    await user.press(ui.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        "Ocorrência registrada",
        "Sua ocorrência foi salva.",
      );
    });

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/ocorrencias$/),
      expect.objectContaining({
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: "Bearer jwt-teste",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          tipo: "Limpeza",
          descricao: "Lixo acumulado",
          latitude: -15.8,
          longitude: -48.0,
        }),
      }),
    );
  });

  it("mostra o erro retornado pela API", async () => {
    mockFetch.mockResolvedValue(
      jsonResponse({ error: "Descrição muito curta" }, false),
    );
    const { ui, user } = await openRegistrationForm();
    await user.press(ui.getByRole("button", { name: "Segurança" }));
    await user.type(
      ui.getByPlaceholderText("Descreva a ocorrência"),
      "Portão aberto",
    );
    await user.press(ui.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith("Erro", "Descrição muito curta");
    });
  });

  it("usa a posição padrão quando a permissão de localização é negada", async () => {
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        status: Location.PermissionStatus.DENIED,
        granted: false,
        expires: "never",
        canAskAgain: true,
      });
    const { ui, user } = await openRegistrationForm();
    await user.press(ui.getByRole("button", { name: "Outro" }));
    await user.type(
      ui.getByPlaceholderText("Descreva a ocorrência"),
      "Ocorrência sem localização precisa",
    );
    await user.press(ui.getByRole("button", { name: "Salvar" }));

    await waitFor(() => expect(mockFetch).toHaveBeenCalled());

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/ocorrencias$/),
      expect.objectContaining({
        body: JSON.stringify({
          tipo: "Outro",
          descricao: "Ocorrência sem localização precisa",
          latitude: -15.7801,
          longitude: -47.9292,
        }),
      }),
    );
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
  });

  it("lista ocorrências com data, descrição e localização", async () => {
    mockFetch.mockResolvedValue(
      jsonResponse([
        {
          id: "ocorrencia-1",
          tipo: "Iluminação",
          descricao: "Rua escura",
          latitude: -15.8398986,
          longitude: -48.034833,
          criadaEm: "2026-11-29T19:06:38.551Z",
        },
      ]),
    );
    const { ui } = await openHistory();

    expect(await ui.findByText("Iluminação")).toBeTruthy();
    expect(ui.getByText("Rua escura")).toBeTruthy();
    expect(ui.getByText(/2026/)).toBeTruthy();
    expect(
      ui.getByText("Localização: -15.83990, -48.03483"),
    ).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/ocorrencias$/),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-teste",
        }),
      }),
    );
  });

  it("navega para a tela de notificações", async () => {
    await openNotifications();

    expect(router.push).toHaveBeenCalledWith("/notificacoes");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("mostra e abre o painel somente para administrador", async () => {
    mockUseSessao.mockReturnValue({
      token: "jwt-admin",
      usuario: {
        id: "admin-teste",
        nomeUsuario: "admin",
        email: "admin@unb.br",
        perfil: "administrador",
      },
      sair: jest.fn(),
    });
    const ui = await render(<Mapa />);
    const user = userEvent.setup();

    await ui.findByText("☰");
    await user.press(ui.getByRole("button", { name: "Abrir menu" }));
    await user.press(
      ui.getByRole("button", { name: "Painel administrativo" }),
    );

    expect(router.push).toHaveBeenCalledWith("/admin");
  });

  it("informa quando ainda não há ocorrências", async () => {
    mockFetch.mockResolvedValue(jsonResponse([]));
    const { ui } = await openHistory();

    expect(
      await ui.findByText("Nenhuma ocorrência registrada."),
    ).toBeTruthy();
  });

  it("exibe erro e permite tentar carregar o histórico novamente", async () => {
    mockFetch
      .mockResolvedValueOnce(
        jsonResponse({ error: "Serviço indisponível" }, false),
      )
      .mockResolvedValueOnce(
        jsonResponse([
          {
            id: "ocorrencia-2",
            tipo: "Limpeza",
            descricao: "Lixo acumulado",
            latitude: null,
            longitude: null,
            criadaEm: "2026-11-29T19:06:38.551Z",
          },
        ]),
      );
    const { ui, user } = await openHistory();

    expect(await ui.findByText("Serviço indisponível")).toBeTruthy();
    await user.press(ui.getByRole("button", { name: "Tentar novamente" }));

    expect(await ui.findByText("Lixo acumulado")).toBeTruthy();
    expect(ui.getByText("Localização indisponível")).toBeTruthy();
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("indica quando o histórico está carregando", async () => {
    let concluirRequisicao: ((response: Response) => void) | undefined;
    mockFetch.mockImplementation(
      () =>
        new Promise((resolve) => {
          concluirRequisicao = resolve;
        }),
    );
    const { ui } = await openHistory();

    expect(await ui.findByText("Carregando histórico...")).toBeTruthy();
    if (!concluirRequisicao) {
      throw new Error("A requisição de histórico não foi iniciada.");
    }
    concluirRequisicao(jsonResponse([]));

    expect(
      await ui.findByText("Nenhuma ocorrência registrada."),
    ).toBeTruthy();
  });
});
