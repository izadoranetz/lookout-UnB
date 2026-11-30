import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Tabela de estatísticas por região (UC07-TABELA)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const previaOriginal = process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
  const back = jest.fn();
  const replace = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    jest.mocked(useRouter).mockReturnValue({
      back,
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

  it("UC07-TABELA: alterna entre gráfico e tabela", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => estatisticasMes,
    } as Response);

    const descricaoGrafico =
      "Gráfico de barras. Campus Darcy Ribeiro, região selecionada: 24. Campus Gama: 11. Campus Planaltina: 7. Campus Ceilândia: 6.";
    const { getByLabelText, getByRole, getByText, queryByLabelText } =
      await render(<PorRegiao />);

    await waitFor(() =>
      expect(getByLabelText(descricaoGrafico)).toBeTruthy(),
    );
    await fireEvent.press(getByRole("button", { name: "Ver como tabela" }));

    await waitFor(() => expect(getByText("Região")).toBeTruthy());
    expect(getByText("Ocorrências")).toBeTruthy();
    expect(getByText("Campus Darcy Ribeiro")).toBeTruthy();
    expect(getByText("24")).toBeTruthy();
    expect(queryByLabelText(descricaoGrafico)).toBeNull();
    expect(getByRole("button", { name: "Ver como gráfico" })).toBeTruthy();

    fireEvent.press(getByRole("button", { name: "Ver como gráfico" }));
    await waitFor(() =>
      expect(getByLabelText(descricaoGrafico)).toBeTruthy(),
    );
    expect(getByRole("button", { name: "Ver como tabela" })).toBeTruthy();
  });
});
