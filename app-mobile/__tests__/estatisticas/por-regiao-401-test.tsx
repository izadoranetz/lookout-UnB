import { render, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

describe("Estatísticas por região (UC07, US12)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const replace = jest.fn();
  const setParams = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(useRouter).mockReturnValue({
      replace,
      setParams,
    } as unknown as ReturnType<typeof useRouter>);
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (urlApiOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = urlApiOriginal;
    }
  });

  it("TD13-R1 (tela): 401 volta ao login sem mostrar erro", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: "Usuário não autenticado" }),
    } as Response);

    const { queryByText } = await render(<PorRegiao />);

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/entrar"));
    expect(
      queryByText("Não foi possível carregar as estatísticas."),
    ).toBeNull();
  });
});
