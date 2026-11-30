import { fireEvent, render } from "@testing-library/react-native";
import { useRouter } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import PorRegiao from "../../src/app/estatisticas/index";

jest.mock("expo-router", () => ({
  useRouter: jest.fn(),
}));

describe("Navegação de Estatísticas por região", () => {
  const back = jest.fn();
  const replace = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(useRouter).mockReturnValue({
      back,
      replace,
    } as unknown as ReturnType<typeof useRouter>);
    jest
      .spyOn(globalThis, "fetch")
      .mockReturnValue(new Promise<Response>(() => {}));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("volta ao mapa pelo botão acessível", async () => {
    const { getByRole } = await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 59, right: 0, bottom: 34, left: 0 },
        }}
      >
        <PorRegiao />
      </SafeAreaProvider>,
    );

    fireEvent.press(getByRole("button", { name: "Voltar" }));

    expect(back).toHaveBeenCalledTimes(1);
  });
});
