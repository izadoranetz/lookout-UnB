
const {
  criarServicoConfiguracoes,
} = require('../configuracoesAdmin');

function ambiente({ falhaGravacao = false } = {}) {
  let estado = {
    tipos: [
      {
        id: 't1',
        nome: 'Infraestrutura',
        ativo: true,
      },
      {
        id: 't2',
        nome: 'Incêndio',
        ativo: true,
      },
      {
        id: 't3',
        nome: 'Alagamento',
        ativo: false,
      },
    ],

    areas: [
      {
        id: 'a1',
        nome: 'UnB - Darcy Ribeiro',
        latitude: -15.763,
        longitude: -47.870,
        raioMetros: 1500,
        ativo: true,
      },
      {
        id: 'a2',
        nome: 'Área desativada',
        latitude: -15.900,
        longitude: -47.900,
        raioMetros: 500,
        ativo: false,
      },
    ],
  };

  const admin = {
    id: 'admin',
    perfil: 'administrador',
  };

  const usuario = {
    id: 'usuario',
    perfil: 'usuario',
  };

  let sequencia = 0;

  const repositorio = {
    ler: async () => structuredClone(estado),

    atualizar: async transformar => {
      const copia = structuredClone(estado);

      const resultado = transformar(copia);

      if (falhaGravacao) {
        throw new Error('Falha de gravação');
      }

      estado = copia;

      return resultado;
    },
  };

  const servico = criarServicoConfiguracoes({
    repositorio,
    gerarId: () => `novo-${++sequencia}`,
  });

  return {
    servico,
    admin,
    usuario,
    repositorio,
  };
}

function novaArea(alteracoes = {}) {
  return {
    nome: 'Nova área',
    latitude: -15.800,
    longitude: -47.850,
    raioMetros: 1000,
    ...alteracoes,
  };
}

// TD14 - Autorização

describe('TD14: autorização administrativa', () => {
  test('nega acesso sem autenticação', async () => {
    const { servico } = ambiente();

    await expect(
      servico.listarTipos(null)
    ).rejects.toMatchObject({
      statusCode: 401,
    });

    await expect(
      servico.criarArea(null, novaArea())
    ).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  test('nega operações administrativas ao usuário comum', async () => {
    const { servico, usuario } = ambiente();

    const operacoes = [
      () => servico.listarTipos(usuario),
      () => servico.criarTipo(usuario, { nome: 'Teste' }),
      () => servico.editarTipo(usuario, 't1', { nome: 'Teste' }),
      () => servico.desativarTipo(usuario, 't1'),
      () => servico.listarAreas(usuario),
      () => servico.criarArea(usuario, novaArea()),
      () => servico.editarArea(usuario, 'a1', novaArea()),
      () => servico.removerArea(usuario, 'a1'),
    ];

    for (const executar of operacoes) {
      await expect(
        executar()
      ).rejects.toMatchObject({
        statusCode: 403,
      });
    }
  });
});

// UC11 - Gerenciamento de tipos

describe('UC11: tipos de ocorrência', () => {
  test('lista tipos ativos e inativos para o administrador', async () => {
    const { servico, admin } = ambiente();

    const tipos = await servico.listarTipos(admin);

    expect(tipos).toHaveLength(3);

    expect(tipos.map(t => t.id)).toEqual([
      't1',
      't2',
      't3',
    ]);
  });

  test('cadastra um novo tipo ativo', async () => {
    const { servico, admin, repositorio } = ambiente();

    const tipo = await servico.criarTipo(admin, {
      nome: 'Segurança',
    });

    expect(tipo).toEqual({
      id: 'novo-1',
      nome: 'Segurança',
      ativo: true,
    });

    const estado = await repositorio.ler();

    expect(estado.tipos).toContainEqual(tipo);
  });

  test('edita o nome sem alterar o identificador', async () => {
    const { servico, admin, repositorio } = ambiente();

    const tipo = await servico.editarTipo(admin, 't1', {
      nome: 'Problemas estruturais',
    });

    expect(tipo.id).toBe('t1');
    expect(tipo.nome).toBe('Problemas estruturais');

    const estado = await repositorio.ler();

    expect(estado.tipos[0]).toEqual(tipo);
  });

  test('desativa tipo sem excluir o registro', async () => {
    const { servico, admin, repositorio } = ambiente();

    await servico.desativarTipo(admin, 't1');

    const estado = await repositorio.ler();

    expect(estado.tipos).toHaveLength(3);
    expect(estado.tipos[0].ativo).toBe(false);

    const disponiveis = await servico.listarTiposAtivos();

    expect(disponiveis.map(t => t.id)).toEqual(['t2']);
  });

  test('rejeita nome vazio', async () => {
    const { servico, admin } = ambiente();

    await expect(
      servico.criarTipo(admin, { nome: '   ' })
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('rejeita nome de tipo duplicado', async () => {
    const { servico, admin } = ambiente();

    await expect(
      servico.criarTipo(admin, {
        nome: ' infraestrutura ',
      })
    ).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  test('rejeita edição de tipo inexistente', async () => {
    const { servico, admin } = ambiente();

    await expect(
      servico.editarTipo(admin, 'inexistente', {
        nome: 'Teste',
      })
    ).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});

// UC11 - Gerenciamento de áreas

describe('UC11: áreas permitidas', () => {
  test('lista as áreas cadastradas', async () => {
    const { servico, admin } = ambiente();

    const areas = await servico.listarAreas(admin);

    expect(areas).toHaveLength(2);
  });

  test('cadastra área com nome, coordenadas e raio', async () => {
    const { servico, admin, repositorio } = ambiente();

    const dados = novaArea();

    const area = await servico.criarArea(admin, dados);

    expect(area).toEqual({
      id: 'novo-1',
      ...dados,
      ativo: true,
    });

    const estado = await repositorio.ler();

    expect(estado.areas).toContainEqual(area);
  });

  test('edita área sem alterar seu identificador', async () => {
    const { servico, admin, repositorio } = ambiente();

    const area = await servico.editarArea(admin, 'a1', {
      nome: 'Campus Darcy Ribeiro',
      latitude: -15.763,
      longitude: -47.870,
      raioMetros: 2000,
    });

    expect(area.id).toBe('a1');
    expect(area.raioMetros).toBe(2000);
    expect(area.nome).toBe('Campus Darcy Ribeiro');

    const estado = await repositorio.ler();

    expect(estado.areas[0]).toEqual(area);
  });

  test('remove área logicamente, preservando o registro', async () => {
    const { servico, admin, repositorio } = ambiente();

    await servico.removerArea(admin, 'a1');

    const estado = await repositorio.ler();

    expect(estado.areas).toHaveLength(2);
    expect(estado.areas[0].ativo).toBe(false);
  });

  test('rejeita nome de área duplicado', async () => {
    const { servico, admin } = ambiente();

    await expect(
      servico.criarArea(
        admin,
        novaArea({
          nome: 'UnB - Darcy Ribeiro',
        })
      )
    ).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  test.each([
    { latitude: 91 },
    { longitude: -181 },
    { raioMetros: 0 },
    { raioMetros: -100 },
  ])('rejeita dados geográficos inválidos: %j', async alteracoes => {
    const { servico, admin } = ambiente();

    await expect(
      servico.criarArea(
        admin,
        novaArea(alteracoes)
      )
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('rejeita remoção de área inexistente', async () => {
    const { servico, admin } = ambiente();

    await expect(
      servico.removerArea(admin, 'inexistente')
    ).rejects.toMatchObject({
      statusCode: 404,
    });
  });
});

// T52 - Validação da localização

describe('T52: validação de coordenadas', () => {
  test('aceita localização dentro de área permitida', async () => {
    const { servico } = ambiente();

    const area = await servico.validarLocalizacao(
      -15.764,
      -47.871
    );

    expect(area.id).toBe('a1');
  });

  test('rejeita localização fora das áreas permitidas', async () => {
    const { servico } = ambiente();

    await expect(
      servico.validarLocalizacao(-16.500, -48.500)
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('rejeita localização em área desativada', async () => {
    const { servico } = ambiente();

    await expect(
      servico.validarLocalizacao(-15.900, -47.900)
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });
});

// TD14 - Falha no servidor

describe('TD14: falha de persistência', () => {
  test('não altera os dados quando a gravação falha', async () => {
    const { servico, admin, repositorio } = ambiente({
      falhaGravacao: true,
    });

    const original = await repositorio.ler();

    await expect(
      servico.criarTipo(admin, {
        nome: 'Novo tipo',
      })
    ).rejects.toThrow('Falha de gravação');

    const atual = await repositorio.ler();

    expect(atual).toEqual(original);
  });
});
