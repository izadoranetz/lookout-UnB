import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import Estatisticas from "../../src/app/estatisticas";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Tabela da evolução das estatísticas", () => {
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

  it("alterna entre gráfico e tabela com datas e ocorrências", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => estatisticasMes,
    } as Response);

    const descricaoGrafico =
      "Gráfico de linha. 30 pontos de 31/10 a 29/11. Último ponto: 0.";
    const {
      getAllByText,
      getByLabelText,
      getByRole,
      getByText,
      queryByLabelText,
    } = await render(<Estatisticas />);
    await fireEvent.press(getByRole("tab", { name: "Evolução" }));

    await waitFor(() =>
      expect(getByLabelText(descricaoGrafico)).toBeTruthy(),
    );
    await fireEvent.press(getByRole("button", { name: "Ver como tabela" }));

    await waitFor(() => expect(getByText("Data")).toBeTruthy());
    expect(getByText("Ocorrências")).toBeTruthy();
    expect(getByText("31/10")).toBeTruthy();
    expect(getByText("29/11")).toBeTruthy();
    expect(getAllByText("1")).toHaveLength(24);
    expect(getAllByText("0")).toHaveLength(6);
    expect(queryByLabelText(descricaoGrafico)).toBeNull();
    expect(getByRole("button", { name: "Ver como gráfico" })).toBeTruthy();

    fireEvent.press(getByRole("button", { name: "Ver como gráfico" }));
    await waitFor(() =>
      expect(getByLabelText(descricaoGrafico)).toBeTruthy(),
    );
    expect(getByRole("button", { name: "Ver como tabela" })).toBeTruthy();
  });
});
