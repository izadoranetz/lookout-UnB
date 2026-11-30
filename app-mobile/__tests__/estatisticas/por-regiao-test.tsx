import { render } from "@testing-library/react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import PorRegiao from "../../src/app/estatisticas/index";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
  useLocalSearchParams: jest.fn(),
}));

describe("Estatísticas por região (UC07, US12)", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;
  const replace = jest.fn();
  const setParams = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(useRouter).mockReturnValue({
      replace,
      setParams,
    } as unknown as ReturnType<typeof useRouter>);
    jest.mocked(useLocalSearchParams).mockReturnValue({});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (urlApiOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = urlApiOriginal;
    }
  });

  it("UC07-CARREGANDO: mostra a mensagem enquanto a chamada está pendente", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const fetch = jest
      .spyOn(globalThis, "fetch")
      .mockReturnValue(new Promise<Response>(() => {}));

    const { getByText } = await render(<PorRegiao />);

    expect(getByText("Carregando estatísticas...")).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith(
      "https://api.lookout.test/estatisticas?periodo=mes",
    );
  });
});
