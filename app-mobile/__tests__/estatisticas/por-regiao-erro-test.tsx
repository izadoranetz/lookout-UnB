import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";
import { estatisticasVazias } from "../../test-support/estatisticas";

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
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (urlApiOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = urlApiOriginal;
    }
  });

  it("TD13-R2 (tela): erro técnico permite repetir a consulta", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const fetch = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Erro interno" }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => estatisticasVazias,
      } as Response);

    const { getByRole, getByText } = await render(<PorRegiao />);

    await waitFor(() =>
      expect(
        getByText("Não foi possível carregar as estatísticas."),
      ).toBeTruthy(),
    );
    fireEvent.press(getByRole("button", { name: "Tentar novamente" }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  });
});
