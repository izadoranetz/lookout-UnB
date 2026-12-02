import { render, waitFor } from "@testing-library/react-native";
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
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (urlApiOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = urlApiOriginal;
    }
  });

  it("TD13-R3 (tela): resposta vazia mantém o seletor de período", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => estatisticasVazias,
    } as Response);

    const { getByRole, getByText } = await render(<PorRegiao />);

    await waitFor(() =>
      expect(getByText("Não há ocorrências no período.")).toBeTruthy(),
    );
    expect(getByRole("radio", { name: "Semana" })).toBeTruthy();
    expect(getByRole("radio", { name: "Mês", selected: true })).toBeTruthy();
    expect(getByRole("radio", { name: "Ano" })).toBeTruthy();
  });
});
