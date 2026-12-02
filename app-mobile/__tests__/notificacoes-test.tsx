import { render, userEvent, waitFor } from "@testing-library/react-native";
import * as Location from "expo-location";
import { useRouter } from "expo-router";

import TelaNotificacoes from "../src/components/notificacoes/TelaNotificacoes";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

jest.mock("../src/contexts/SessaoContext", () => ({
  useSessao: () => ({ token: "jwt-teste" }),
}));

jest.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

function jsonResponse(body: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 400,
    json: async () => body,
  } as Response;
}

describe("tela de notificações", () => {
  const mockFetch = jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>();
  const back = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useRouter).mockReturnValue({
      back,
    } as unknown as ReturnType<typeof useRouter>);
    mockFetch.mockResolvedValue(jsonResponse({ notifications: [] }));
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      writable: true,
      value: mockFetch,
    });
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        status: "granted" as Location.PermissionStatus,
        granted: true,
        expires: "never",
        canAskAgain: true,
      });
    jest.mocked(Location.getCurrentPositionAsync).mockResolvedValue({
      coords: {
        latitude: -15.839,
        longitude: -48.026,
        altitude: 0,
        accuracy: 5,
        altitudeAccuracy: 5,
        heading: 0,
        speed: 0,
      },
      timestamp: Date.now(),
    });
  });

  it("marca uma notificação como lida para o usuário autenticado", async () => {
    const notification = {
      id: "n1",
      userId: "u1",
      occurrenceId: "o1",
      kind: "status",
      title: "Ocorrência atualizada",
      body: "Agora está resolvida",
      createdAt: "2026-12-01T10:00:00.000Z",
      read: false,
    };
    mockFetch
      .mockResolvedValueOnce(jsonResponse({ notifications: [notification] }))
      .mockResolvedValueOnce(
        jsonResponse({ notification: { ...notification, read: true } }),
      );
    const ui = await render(<TelaNotificacoes />);
    const user = userEvent.setup();

    await user.press(await ui.findByRole("button", { name: "Marcar como lida" }));

    await waitFor(() => {
      expect(ui.queryByRole("button", { name: "Marcar como lida" })).toBeNull();
    });
    expect(mockFetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/me\/notifications\/n1\/read$/),
      expect.objectContaining({
        method: "PATCH",
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-teste",
        }),
      }),
    );
  });

  it("permite acompanhar uma ocorrência", async () => {
    mockFetch.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith("/me/notifications")) {
        return jsonResponse({ notifications: [] });
      }
      if (url.endsWith("/occurrences")) {
        return jsonResponse({
          occurrences: [
            {
              id: "o1",
              type: "Limpeza",
              description: "Lixo acumulado",
              lat: -15.839,
              lng: -48.026,
              status: "aberta",
              createdAt: "2026-12-01T10:00:00.000Z",
            },
          ],
        });
      }
      if (url.endsWith("/me/follows")) {
        return jsonResponse({ occurrences: [] });
      }
      if (url.endsWith("/occurrences/o1/follow") && init?.method === "POST") {
        return jsonResponse({ following: true });
      }
      throw new Error(`Requisição não esperada: ${url}`);
    });

    const ui = await render(<TelaNotificacoes />);
    const user = userEvent.setup();
    await user.press(ui.getByRole("tab", { name: "Acompanhar" }));
    await user.press(await ui.findByRole("button", { name: "Acompanhar" }));

    expect(
      await ui.findByRole("button", { name: "Deixar de acompanhar" }),
    ).toBeTruthy();
  });

  it("salva tipos, raio e localização atual nas preferências", async () => {
    let preferenciasSalvas: Record<string, unknown> | null = null;
    mockFetch.mockImplementation(async (input, init) => {
      const url = String(input);
      if (url.endsWith("/me/notifications")) {
        return jsonResponse({ notifications: [] });
      }
      if (url.endsWith("/me/notification-preferences") && !init?.method) {
        return jsonResponse({ preferences: null });
      }
      if (url.endsWith("/me/notification-preferences") && init?.method === "PUT") {
        preferenciasSalvas = JSON.parse(String(init.body));
        return jsonResponse({ preferences: preferenciasSalvas });
      }
      throw new Error(`Requisição não esperada: ${url}`);
    });

    const ui = await render(<TelaNotificacoes />);
    const user = userEvent.setup();
    await user.press(ui.getByRole("tab", { name: "Preferências" }));
    await user.press(await ui.findByRole("button", { name: "Limpeza" }));
    await user.press(ui.getByRole("button", { name: "Usar minha localização" }));
    await user.press(ui.getByRole("button", { name: "5 km" }));
    await user.press(ui.getByRole("button", { name: "Salvar preferências" }));

    expect(await ui.findByText("Preferências salvas.")).toBeTruthy();
    expect(preferenciasSalvas).toEqual({
      types: ["Limpeza"],
      center: { lat: -15.839, lng: -48.026 },
      radiusKm: 5,
    });
  });
});
