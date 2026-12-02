import * as Location from "expo-location";
import { render, waitFor } from "@testing-library/react-native";
import Mapa from "../src/app/index";

jest.mock("expo-location", () => ({
  PermissionStatus: { DENIED: "denied" },
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

jest.mock("../src/contexts/SessaoContext", () => ({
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

describe("Mapa", () => {
  it("usa a posição padrão de Brasília quando a permissão de localização é negada", async () => {
    jest
      .mocked(Location.requestForegroundPermissionsAsync)
      .mockResolvedValue({
        status: Location.PermissionStatus.DENIED,
        expires: "never",
        granted: false,
        canAskAgain: false,
      });

    const { getByTestId } = await render(<Mapa />);

    await waitFor(() => {
      expect(getByTestId("mapa").props.accessibilityLabel).toBe(
        "-15.7801,-47.9292",
      );
    });
    expect(Location.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1);
  });
});
