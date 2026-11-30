import { StyleSheet } from "react-native";
import { render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";
import { cores } from "../../src/theme/tokens";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Estatísticas por região (UC07, US12)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const back = jest.fn();
  const replace = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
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
  });

  it("TD13-R4 (tela): mostra barras, região selecionada e total", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => estatisticasMes,
    } as Response);

    const { getByLabelText, getByTestId, getByText } = await render(
      <PorRegiao />,
    );

    await waitFor(() =>
      expect(
        getByLabelText(
          "Gráfico de barras. Campus Darcy Ribeiro, região selecionada: 24. Campus Gama: 11. Campus Planaltina: 7. Campus Ceilândia: 6.",
        ),
      ).toBeTruthy(),
    );
    expect(getByText("Ocorrências por região")).toBeTruthy();
    expect(getByText("Últimos 30 dias · 48 no total")).toBeTruthy();
    expect(getByText("Campus Darcy Ribeiro")).toBeTruthy();
    expect(getByText("24")).toBeTruthy();
    expect(getByText("Campus Gama")).toBeTruthy();
    expect(getByText("11")).toBeTruthy();
    expect(getByText("Campus Planaltina")).toBeTruthy();
    expect(getByText("7")).toBeTruthy();
    expect(getByText("Campus Ceilândia")).toBeTruthy();
    expect(getByText("6")).toBeTruthy();

    const barraSelecionada = StyleSheet.flatten(
      getByTestId("barra-darcy-ribeiro").props.style,
    );
    const barraNaoSelecionada = StyleSheet.flatten(
      getByTestId("barra-gama").props.style,
    );
    expect(barraSelecionada?.backgroundColor).toBe(cores.primaria);
    expect(barraNaoSelecionada?.backgroundColor).toBe(cores.desligado);
  });
});
