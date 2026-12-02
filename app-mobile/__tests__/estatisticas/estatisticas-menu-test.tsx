import * as Location from "expo-location";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { router } from "expo-router";
import Mapa from "../../src/app";

jest.mock("expo-location", () => ({
  PermissionStatus: { DENIED: "denied" },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

jest.mock("expo-router", () => ({
  router: {
    push: jest.fn(),
  },
}));

jest.mock("../../src/contexts/SessaoContext", () => ({
  useSessao: () => ({ token: "jwt-teste", sair: jest.fn() }),
}));

jest.mock("react-native-maps", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { View } =
    jest.requireActual<typeof import("react-native")>("react-native");

  return {
    __esModule: true,
    default: ({
      initialRegion,
    }: {
      initialRegion: { latitude: number; longitude: number };
    }) =>
      React.createElement(View, {
        testID: "mapa",
        accessibilityLabel: `${initialRegion.latitude},${initialRegion.longitude}`,
      }),
  };
});

describe("Menu do mapa", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        status: Location.PermissionStatus.DENIED,
        expires: "never",
        granted: false,
        canAskAgain: false,
      });
  });

  it("navega para Estatísticas ao tocar na opção do menu", async () => {
    const { getByTestId, getByText } = await render(<Mapa />);

    await waitFor(() => expect(getByTestId("mapa")).toBeTruthy());
    const botaoMenu = getByText("☰").parent;
    if (!botaoMenu) {
      throw new Error("Botão do menu não encontrado");
    }
    fireEvent.press(botaoMenu);
    await waitFor(() => expect(getByText("Info do usuário")).toBeTruthy());
    fireEvent.press(getByText("Estatísticas"));

    expect(router.push).toHaveBeenCalledWith("/estatisticas");
  });
});
