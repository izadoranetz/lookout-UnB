import { fireEvent, render } from "@testing-library/react-native";
import ControleSegmentado from "../../src/components/ControleSegmentado";

describe("ControleSegmentado", () => {
  it("UC07-CONTROLE: mostra opções, destaca a ativa e chama onChange", async () => {
    const onChange = jest.fn();
    const { getByRole } = await render(
      <ControleSegmentado
        opcoes={["Semana", "Mês", "Ano"]}
        valorAtivo="Mês"
        onChange={onChange}
      />,
    );

    expect(getByRole("radio", { name: "Semana" })).toBeTruthy();
    expect(getByRole("radio", { name: "Mês", selected: true })).toBeTruthy();
    expect(getByRole("radio", { name: "Ano" })).toBeTruthy();

    fireEvent.press(getByRole("radio", { name: "Ano" }));

    expect(onChange).toHaveBeenCalledWith("Ano");
  });
});
