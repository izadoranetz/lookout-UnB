
import React from "react";

import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react-native";

import GerenciarTipos from
  "../../src/components/admin/GerenciarTipos";

import GerenciarAreas from
  "../../src/components/admin/GerenciarAreas";

import type {
  GerenciarTiposProps,
} from "../../src/components/admin/GerenciarTipos";

import type {
  GerenciarAreasProps,
} from "../../src/components/admin/GerenciarAreas";

const tipo = {
  id: "tipo-1",
  nome: "Infraestrutura",
  ativo: true,
};

const tipoInativo = {
  id: "tipo-2",
  nome: "Outros",
  ativo: false,
};

const area = {
  id: "area-1",
  nome: "Campus Darcy Ribeiro",
  latitude: -15.763,
  longitude: -47.870,
  raioMetros: 1000,
  ativo: true,
};

const areaInativa = {
  id: "area-2",
  nome: "Área antiga",
  latitude: -15.8,
  longitude: -47.9,
  raioMetros: 500,
  ativo: false,
};

function ambienteTipos(
  alteracoes: Partial<GerenciarTiposProps> = {}
): GerenciarTiposProps {
  return {
    tipos: [tipo, tipoInativo],

    salvando: false,

    onCriarTipo: jest.fn(async () => true),
    onEditarTipo: jest.fn(async () => true),
    onDesativarTipo: jest.fn(async () => true),

    ...alteracoes,
  };
}

function ambienteAreas(
  alteracoes: Partial<GerenciarAreasProps> = {}
): GerenciarAreasProps {
  return {
    areas: [area, areaInativa],

    salvando: false,

    onCriarArea: jest.fn(async () => true),
    onEditarArea: jest.fn(async () => true),
    onRemoverArea: jest.fn(async () => true),

    ...alteracoes,
  };
}

async function preencherArea(
  dados: {
    nome?: string;
    latitude?: string;
    longitude?: string;
    raio?: string;
  } = {}
) {
  await fireEvent.changeText(
    screen.getByTestId("nome-area"),
    dados.nome ?? "Campus Gama"
  );

  await fireEvent.changeText(
    screen.getByTestId("latitude-area"),
    dados.latitude ?? "-15,989"
  );

  await fireEvent.changeText(
    screen.getByTestId("longitude-area"),
    dados.longitude ?? "-48,045"
  );

  await fireEvent.changeText(
    screen.getByTestId("raio-area"),
    dados.raio ?? "500"
  );
}

describe("US13: gerenciamento de tipos", () => {
  test("TD14: apresenta tipos ativos e inativos", async () => {
    await render(
      <GerenciarTipos {...ambienteTipos()} />
    );

    expect(
      screen.getByText("Infraestrutura")
    ).toBeTruthy();

    expect(
      screen.getByText("Outros")
    ).toBeTruthy();

    expect(
      screen.getByTestId("situacao-tipo-1")
        .props.children
    ).toBe("Ativo");

    expect(
      screen.getByTestId("situacao-tipo-2")
        .props.children
    ).toBe("Inativo");

    expect(
      screen.queryByTestId("desativar-tipo-2")
    ).toBeNull();
  });

  test("TD14: cadastra um novo tipo", async () => {
    const props = ambienteTipos();

    await render(
      <GerenciarTipos {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("novo-tipo")
    );

    await fireEvent.changeText(
      screen.getByTestId("nome-tipo"),
      " Segurança "
    );

    await fireEvent.press(
      screen.getByTestId("salvar-tipo")
    );

    expect(props.onCriarTipo)
      .toHaveBeenCalledWith({
        nome: "Segurança",
      });

    await waitFor(() => {
      expect(
        screen.queryByTestId("nome-tipo")
      ).toBeNull();
    });
  });

  test("TD14: impede cadastro com nome vazio", async () => {
    const props = ambienteTipos();

    await render(
      <GerenciarTipos {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("novo-tipo")
    );

    await fireEvent.changeText(
      screen.getByTestId("nome-tipo"),
      "   "
    );

    await fireEvent.press(
      screen.getByTestId("salvar-tipo")
    );

    expect(
      props.onCriarTipo
    ).not.toHaveBeenCalled();

    expect(
      screen.getByText("Informe o nome do tipo.")
    ).toBeTruthy();
  });

  test("TD14: edita um tipo existente", async () => {
    const props = ambienteTipos();

    await render(
      <GerenciarTipos {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("editar-tipo-1")
    );

    expect(
      screen.getByTestId("nome-tipo").props.value
    ).toBe("Infraestrutura");

    await fireEvent.changeText(
      screen.getByTestId("nome-tipo"),
      "Manutenção"
    );

    await fireEvent.press(
      screen.getByTestId("salvar-tipo")
    );

    expect(props.onEditarTipo)
      .toHaveBeenCalledWith(
        "tipo-1",
        { nome: "Manutenção" }
      );
  });

  test("TD14: permite cancelar e confirmar a desativação", async () => {
    const props = ambienteTipos();

    await render(
      <GerenciarTipos {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("desativar-tipo-1")
    );

    expect(
      props.onDesativarTipo
    ).not.toHaveBeenCalled();

    await fireEvent.press(
      screen.getByTestId("cancelar-desativacao")
    );

    expect(
      props.onDesativarTipo
    ).not.toHaveBeenCalled();

    await fireEvent.press(
      screen.getByTestId("desativar-tipo-1")
    );

    await fireEvent.press(
      screen.getByTestId("confirmar-desativacao")
    );

    expect(props.onDesativarTipo)
      .toHaveBeenCalledTimes(1);

    expect(props.onDesativarTipo)
      .toHaveBeenCalledWith("tipo-1");
  });

  test("mantém o formulário aberto quando o cadastro falha", async () => {
    const props = ambienteTipos({
      onCriarTipo: jest.fn(async () => false),
    });

    await render(
      <GerenciarTipos {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("novo-tipo")
    );

    await fireEvent.changeText(
      screen.getByTestId("nome-tipo"),
      "Infraestrutura"
    );

    await fireEvent.press(
      screen.getByTestId("salvar-tipo")
    );

    expect(
      props.onCriarTipo
    ).toHaveBeenCalledTimes(1);

    expect(
      screen.getByTestId("nome-tipo").props.value
    ).toBe("Infraestrutura");
  });
});

describe("US13: gerenciamento de áreas", () => {
  test("TD14: apresenta as áreas cadastradas", async () => {
    await render(
      <GerenciarAreas {...ambienteAreas()} />
    );

    expect(
      screen.getByText("Campus Darcy Ribeiro")
    ).toBeTruthy();

    expect(
      screen.getByText("Área antiga")
    ).toBeTruthy();

    expect(
      screen.getByTestId("situacao-area-1")
        .props.children
    ).toBe("Ativa");

    expect(
      screen.getByTestId("situacao-area-2")
        .props.children
    ).toBe("Inativa");

    expect(
      screen.queryByTestId("remover-area-2")
    ).toBeNull();
  });

  test("TD14: cadastra uma área com coordenadas e raio", async () => {
    const props = ambienteAreas();

    await render(
      <GerenciarAreas {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("nova-area")
    );

    await preencherArea();

    await fireEvent.press(
      screen.getByTestId("salvar-area")
    );

    expect(props.onCriarArea)
      .toHaveBeenCalledWith({
        nome: "Campus Gama",
        latitude: -15.989,
        longitude: -48.045,
        raioMetros: 500,
      });

    await waitFor(() => {
      expect(
        screen.queryByTestId("nome-area")
      ).toBeNull();
    });
  });

  test("TD14: impede cadastro com latitude inválida", async () => {
    const props = ambienteAreas();

    await render(
      <GerenciarAreas {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("nova-area")
    );

    await preencherArea({
      latitude: "100",
    });

    await fireEvent.press(
      screen.getByTestId("salvar-area")
    );

    expect(
      props.onCriarArea
    ).not.toHaveBeenCalled();

    expect(
      screen.getByText("Informe uma latitude válida.")
    ).toBeTruthy();
  });

  test("TD14: impede cadastro com longitude vazia", async () => {
    const props = ambienteAreas();

    await render(
      <GerenciarAreas {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("nova-area")
    );

    await preencherArea({
      longitude: "",
    });

    await fireEvent.press(
      screen.getByTestId("salvar-area")
    );

    expect(
      props.onCriarArea
    ).not.toHaveBeenCalled();

    expect(
      screen.getByText("Informe uma longitude válida.")
    ).toBeTruthy();
  });

  test("TD14: impede cadastro com raio inválido", async () => {
    const props = ambienteAreas();

    await render(
      <GerenciarAreas {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("nova-area")
    );

    await preencherArea({
      raio: "-10",
    });

    await fireEvent.press(
      screen.getByTestId("salvar-area")
    );

    expect(
      props.onCriarArea
    ).not.toHaveBeenCalled();

    expect(
      screen.getByText(
        "Informe um raio maior que zero."
      )
    ).toBeTruthy();
  });

  test("TD14: edita uma área existente", async () => {
    const props = ambienteAreas();

    await render(
      <GerenciarAreas {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("editar-area-1")
    );

    expect(
      screen.getByTestId("nome-area").props.value
    ).toBe("Campus Darcy Ribeiro");

    await fireEvent.changeText(
      screen.getByTestId("raio-area"),
      "1500"
    );

    await fireEvent.press(
      screen.getByTestId("salvar-area")
    );

    expect(props.onEditarArea)
      .toHaveBeenCalledWith(
        "area-1",
        {
          nome: area.nome,
          latitude: area.latitude,
          longitude: area.longitude,
          raioMetros: 1500,
        }
      );
  });

  test("TD14: permite cancelar e confirmar a remoção", async () => {
    const props = ambienteAreas();

    await render(
      <GerenciarAreas {...props} />
    );

    await fireEvent.press(
      screen.getByTestId("remover-area-1")
    );

    expect(
      props.onRemoverArea
    ).not.toHaveBeenCalled();

    await fireEvent.press(
      screen.getByTestId("cancelar-remocao")
    );

    expect(
      props.onRemoverArea
    ).not.toHaveBeenCalled();

    await fireEvent.press(
      screen.getByTestId("remover-area-1")
    );

    await fireEvent.press(
      screen.getByTestId("confirmar-remocao")
    );

    expect(props.onRemoverArea)
      .toHaveBeenCalledTimes(1);

    expect(props.onRemoverArea)
      .toHaveBeenCalledWith("area-1");
  });
});
