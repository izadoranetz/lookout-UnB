import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import Estatisticas from "../../src/app/estatisticas";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Evolução das estatísticas (UC07, US12)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const previaOriginal = process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
  const replace = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    jest.mocked(useRouter).mockReturnValue({
      replace,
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

  it("TD13-R4 (tela): mostra evolução diária com datas e último ponto rotulado", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => estatisticasMes,
    } as Response);

    const { getByLabelText, getByRole, getByText } = await render(
      <Estatisticas />,
    );
    await fireEvent.press(getByRole("tab", { name: "Evolução" }));

    await waitFor(() =>
      expect(getByText("Ocorrências por dia")).toBeTruthy(),
    );
    expect(
      getByLabelText(
        "Gráfico de linha. 30 pontos de 31/10 a 29/11. Último ponto: 0.",
      ),
    ).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith(
      "https://api.lookout.test/estatisticas?periodo=mes",
    );
  });
});
