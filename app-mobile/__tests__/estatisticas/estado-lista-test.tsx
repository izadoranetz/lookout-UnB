import { fireEvent, render } from "@testing-library/react-native";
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

  it("UC07-VAZIO: mostra a mensagem padrão de lista vazia", async () => {
    const { getByText } = await render(<EstadoLista estado="vazio" />);

    expect(getByText("Nada por aqui")).toBeTruthy();
  });

  it("UC07-ERRO: permite tentar novamente", async () => {
    const aoTentarNovamente = jest.fn();
    const { getByRole } = await render(
      <EstadoLista
        estado="erro"
        mensagem="Não foi possível carregar as estatísticas."
        aoTentarNovamente={aoTentarNovamente}
      />,
    );

    fireEvent.press(getByRole("button", { name: "Tentar novamente" }));

    expect(aoTentarNovamente).toHaveBeenCalledTimes(1);
  });
});
