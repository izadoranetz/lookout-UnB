import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";
import type { RespostaEstatisticas } from "../../src/api/estatisticas";
import {
  estatisticasAno,
  estatisticasMes,
  estatisticasSemana,
} from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

type RespostaCompleta = Extract<RespostaEstatisticas, { vazio: false }>;

function respostaComTotais(
  resposta: RespostaCompleta,
  totais: Record<string, number>,
): RespostaCompleta {
  return {
    ...resposta,
    porRegiao: resposta.porRegiao.map((regiao) => ({
      ...regiao,
      total: totais[regiao.regiaoId] ?? 0,
    })),
  };
}

describe("Período das estatísticas por região (F17)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const previaOriginal = process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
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
    if (previaOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    } else {
      process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS = previaOriginal;
    }
  });

  it("F17: atualiza os dados e consulta a API ao mudar o período", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    const fetch = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => estatisticasMes,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () =>
          respostaComTotais(estatisticasSemana, {
            "darcy-ribeiro": 5,
            gama: 3,
            planaltina: 2,
            ceilandia: 1,
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () =>
          respostaComTotais(estatisticasAno, {
            "darcy-ribeiro": 80,
            gama: 40,
            planaltina: 20,
            ceilandia: 10,
          }),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => estatisticasMes,
      } as Response);

    const { getByRole, getByText } = await render(<PorRegiao />);

    await waitFor(() =>
      expect(getByText("Últimos 30 dias · 48 no total")).toBeTruthy(),
    );
    fireEvent.press(getByRole("radio", { name: "Semana" }));
    await waitFor(() =>
      expect(getByText("Últimos 7 dias · 11 no total")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      "https://api.lookout.test/estatisticas?periodo=semana",
    );

    fireEvent.press(getByRole("radio", { name: "Ano" }));
    await waitFor(() =>
      expect(getByText("Últimos 12 meses · 150 no total")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      "https://api.lookout.test/estatisticas?periodo=ano",
    );
    expect(getByRole("radio", { name: "Ano", selected: true })).toBeTruthy();

    fireEvent.press(getByRole("radio", { name: "Mês" }));
    await waitFor(() =>
      expect(getByText("Últimos 30 dias · 48 no total")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      4,
      "https://api.lookout.test/estatisticas?periodo=mes",
    );
  });

  it("F17: mostra os dados da fixture correspondente em modo de prévia", async () => {
    process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS = "true";
    const fetch = jest.spyOn(globalThis, "fetch");

    const { getByRole, getByText } = await render(<PorRegiao />);

    await waitFor(() =>
      expect(getByText("Últimos 30 dias · 48 no total")).toBeTruthy(),
    );
    fireEvent.press(getByRole("radio", { name: "Semana" }));
    await waitFor(() =>
      expect(getByText("Últimos 7 dias · 11 no total")).toBeTruthy(),
    );
    fireEvent.press(getByRole("radio", { name: "Ano" }));
    await waitFor(() =>
      expect(getByText("Últimos 12 meses · 150 no total")).toBeTruthy(),
    );
    fireEvent.press(getByRole("radio", { name: "Mês" }));
    await waitFor(() =>
      expect(getByText("Últimos 30 dias · 48 no total")).toBeTruthy(),
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});
