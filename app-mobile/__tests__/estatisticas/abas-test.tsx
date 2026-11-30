import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import Evolucao from "../../src/app/estatisticas/evolucao";
import PorRegiao from "../../src/app/estatisticas/index";
import {
  estatisticasAno,
  estatisticasMes,
} from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useLocalSearchParams: jest.fn(),
  useRouter: jest.fn(),
}));

describe("Abas das estatísticas", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const previaOriginal = process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
  const back = jest.fn();
  const navigate = jest.fn();
  const replace = jest.fn();
  const setParams = jest.fn();
  let parametrosRota: { periodo?: string; regiaoId?: string };

  beforeEach(() => {
    jest.resetAllMocks();
    delete process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS;
    parametrosRota = {
      periodo: "ano",
      regiaoId: "gama",
    };
    jest.mocked(useLocalSearchParams).mockImplementation(
      () => parametrosRota,
    );
    setParams.mockImplementation((parametros) => {
      Object.assign(parametrosRota, parametros);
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

  it("alterna entre abas mantendo período e região", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const respostaAnoGama = {
      ...estatisticasAno,
      regiao: { id: "gama", nome: "Campus Gama" },
    };
    const respostaMesGama = {
      ...estatisticasMes,
      regiao: { id: "gama", nome: "Campus Gama" },
    };
    const respostas = [
      respostaAnoGama,
      respostaMesGama,
      respostaMesGama,
    ];
    let indiceResposta = 0;
    const fetch = jest
      .spyOn(globalThis, "fetch")
      .mockImplementation(
        async () =>
          ({
            ok: true,
            status: 200,
            json: async () => respostas[indiceResposta++],
          }) as Response,
      );

    const telaRegioes = await render(<PorRegiao />);

    await waitFor(() =>
      expect(telaRegioes.getByText("Últimos 12 meses · 150 no total")).toBeTruthy(),
    );
    await fireEvent.press(telaRegioes.getByRole("radio", { name: "Mês" }));
    await waitFor(() =>
      expect(telaRegioes.getByText("Últimos 30 dias · 48 no total")).toBeTruthy(),
    );
    expect(setParams).toHaveBeenNthCalledWith(1, { periodo: "mes" });
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      "https://api.lookout.test/estatisticas?periodo=mes&regiaoId=gama",
    );

    await fireEvent.press(telaRegioes.getByRole("tab", { name: "Evolução" }));
    expect(navigate).toHaveBeenNthCalledWith(1, {
      pathname: "/estatisticas/evolucao",
      params: { periodo: "mes", regiaoId: "gama" },
    });

    telaRegioes.unmount();
    const telaEvolucao = await render(<Evolucao />);

    await waitFor(() =>
      expect(telaEvolucao.getByText("Ocorrências por dia")).toBeTruthy(),
    );
    expect(fetch).toHaveBeenNthCalledWith(
      3,
      "https://api.lookout.test/estatisticas?periodo=mes&regiaoId=gama",
    );
    expect(
      telaEvolucao.getByRole("radio", { name: "Mês", selected: true }),
    ).toBeTruthy();
    expect(
      telaEvolucao.getByRole("button", { name: "Região: Campus Gama" }),
    ).toBeTruthy();

    await fireEvent.press(telaEvolucao.getByRole("tab", { name: "Por região" }));
    expect(navigate).toHaveBeenNthCalledWith(2, {
      pathname: "/estatisticas",
      params: { periodo: "mes", regiaoId: "gama" },
    });
  });
});
