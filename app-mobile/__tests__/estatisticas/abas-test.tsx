import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useLocalSearchParams: jest.fn(),
  useRouter: jest.fn(),
}));

describe("Abas das estatísticas (F24)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const previaOriginal = process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
  const back = jest.fn();
  const navigate = jest.fn();
  const replace = jest.fn();
  const setParams = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    jest.mocked(useLocalSearchParams).mockReturnValue({
      periodo: "mes",
      regiaoId: "gama",
    });
    jest.mocked(useRouter).mockReturnValue({
      back,
      navigate,
      replace,
      setParams,
    } as unknown as ReturnType<typeof useRouter>);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (urlApiOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = urlApiOriginal;
    }
    if (previaOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    } else {
      process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS = previaOriginal;
    }
  });

  it("F24: trocar abas atualiza o conteúdo sem navegar para outra rota", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        ...estatisticasMes,
        regiao: { id: "gama", nome: "Campus Gama" },
      }),
    } as Response);

    const { getByRole, getByText } = await render(<PorRegiao />);

    await waitFor(() =>
      expect(getByText("Ocorrências por região")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenCalledWith(
      "https://api.lookout.test/estatisticas?periodo=mes&regiaoId=gama",
    );

    await fireEvent.press(getByRole("tab", { name: "Evolução" }));
    await waitFor(() =>
      expect(getByText("Ocorrências por dia")).toBeTruthy(),
    );
    expect(
      getByRole("tab", { name: "Evolução", selected: true }),
    ).toBeTruthy();
    expect(getByRole("button", { name: "Região: Campus Gama" })).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();

    await fireEvent.press(getByRole("tab", { name: "Por região" }));
    await waitFor(() =>
      expect(getByText("Ocorrências por região")).toBeTruthy(),
    );
    expect(getByRole("tab", { name: "Por região", selected: true })).toBeTruthy();
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });
});
