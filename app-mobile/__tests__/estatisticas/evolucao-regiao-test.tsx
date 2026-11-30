import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import Estatisticas from "../../src/app/estatisticas";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Seleção de região na evolução (UC07-A1)", () => {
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

  it("UC07-A1: selecionar outra região consulta a API com regiaoId", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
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
        json: async () => ({
          ...estatisticasMes,
          regiao: { id: "gama", nome: "Campus Gama" },
        }),
      } as Response);

    const { getByRole } = await render(<Estatisticas />);
    await fireEvent.press(getByRole("tab", { name: "Evolução" }));

    await waitFor(() =>
      expect(
        getByRole("button", { name: "Região: Campus Darcy Ribeiro" }),
      ).toBeTruthy(),
    );
    await fireEvent.press(
      getByRole("button", { name: "Região: Campus Darcy Ribeiro" }),
    );
    await fireEvent.press(getByRole("radio", { name: "Campus Gama" }));

    await waitFor(() =>
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        "https://api.lookout.test/estatisticas?periodo=mes&regiaoId=gama",
      ),
    );
    await waitFor(() =>
      expect(
        getByRole("button", { name: "Região: Campus Gama" }),
      ).toBeTruthy(),
    );
  });

  it("UC07-A1: a prévia local troca a série sem consultar a API", async () => {
    process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS = "true";
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => estatisticasMes,
    } as Response);

    const { getByLabelText, getByRole } = await render(<Estatisticas />);
    await fireEvent.press(getByRole("tab", { name: "Evolução" }));

    await waitFor(() =>
      expect(
        getByRole("button", { name: "Região: Campus Darcy Ribeiro" }),
      ).toBeTruthy(),
    );
    await fireEvent.press(
      getByRole("button", { name: "Região: Campus Darcy Ribeiro" }),
    );
    await fireEvent.press(getByRole("radio", { name: "Campus Gama" }));

    await waitFor(() =>
      expect(
        getByLabelText(
          "Gráfico de linha. 30 pontos de 31/10 a 29/11. Último ponto: 1.",
        ),
      ).toBeTruthy(),
    );
    expect(fetch).not.toHaveBeenCalled();
  });
});
