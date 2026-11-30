import { render } from "@testing-library/react-native";
import EstadoLista from "../../src/components/EstadoLista";

describe("EstadoLista", () => {
  it("UC07-CARREGANDO: mostra a mensagem de carregamento", async () => {
    const { getByText } = await render(
      <EstadoLista
        estado="carregando"
        mensagem="Carregando estatísticas..."
      />,
    );

    expect(getByText("Carregando estatísticas...")).toBeTruthy();
  });
});
