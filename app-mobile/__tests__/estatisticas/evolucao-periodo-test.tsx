import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import Estatisticas from "../../src/app/estatisticas";
import {
  estatisticasAno,
  estatisticasMes,
  estatisticasSemana,
} from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Período da evolução das estatísticas", () => {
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

  it("atualiza o título e a consulta ao trocar o período", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const respostas = [estatisticasMes, estatisticasAno, estatisticasSemana];
    let indiceResposta = 0;
    const fetch = jest.spyOn(globalThis, "fetch").mockImplementation(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => respostas[indiceResposta++],
        }) as Response,
    );

    const { getByRole, getByText } = await render(<Estatisticas />);
    await fireEvent.press(getByRole("tab", { name: "Evolução" }));

    await waitFor(() =>
      expect(getByText("Ocorrências por dia")).toBeTruthy(),
    );
    fireEvent.press(getByRole("radio", { name: "Ano" }));
    await waitFor(() =>
      expect(getByText("Ocorrências por mês")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      "https://api.lookout.test/estatisticas?periodo=ano",
    );

    fireEvent.press(getByRole("radio", { name: "Semana" }));
    await waitFor(() =>
      expect(getByText("Ocorrências por dia")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      "https://api.lookout.test/estatisticas?periodo=semana",
    );
  });
});
