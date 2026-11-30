import { render, waitFor } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";
import { estatisticasMes } from "../../test-support/estatisticas";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Prévia local de Estatísticas", () => {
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

  it("UC07-PREVIA: mostra fixture local sem consultar a API", async () => {
    process.env.EXPO_PUBLIC_PREVIEW_ESTATISTICAS = "true";
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: "Usuário não autenticado" }),
    } as Response);

    const { getByText } = await render(<PorRegiao />);

    await waitFor(() =>
      expect(getByText("Campus Darcy Ribeiro")).toBeTruthy(),
    );
    expect(getByText("Prévia local — dados de demonstração")).toBeTruthy();
    expect(getByText("Últimos 30 dias · 48 no total")).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });
});
