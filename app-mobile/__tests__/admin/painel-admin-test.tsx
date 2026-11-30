
import React from 'react';

import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import PainelAdministrativo from
  '../../src/components/admin/PainelAdministrativo';

import type {
  PainelAdministrativoProps,
  OcorrenciaAdmin,
} from '../../src/components/admin/PainelAdministrativo';

function ambiente(
  alteracoes: Partial<PainelAdministrativoProps> = {}
) {
  const ocorrencias: OcorrenciaAdmin[] = [
    {
      id: '1',
      tipo: 'Infraestrutura',
      descricao: 'Buraco na calçada',
      status: 'aberta',
    },
    {
      id: '2',
      tipo: 'Incêndio',
      descricao: 'Fumaça próximo ao campus',
      status: 'em_andamento',
    },
    {
      id: '3',
      tipo: 'Segurança',
      descricao: 'Problema de iluminação',
      status: 'resolvido',
    },
  ];

  const props: PainelAdministrativoProps = {
    ocorrencias,

    contagem: {
      aberta: 1,
      em_andamento: 1,
      resolvido: 1,
    },

    filtro: 'todos',
    carregando: false,
    erro: null,

    onFiltrar: jest.fn(),
    onAlterarStatus: jest.fn(),
    onRecarregar: jest.fn(),

    ...alteracoes,
  };

  return props;
}

describe('US8: painel administrativo', () => {
  test('TD08: apresenta os contadores por status', async () => {
    const props = ambiente({
      contagem: {
        aberta: 5,
        em_andamento: 3,
        resolvido: 8,
      },
    });

    await render(
      <PainelAdministrativo {...props} />
    );

    expect(
      screen.getByText('Painel administrativo')
    ).toBeTruthy();

    expect(
      screen.getByTestId('contador-aberta').props.children
    ).toBe('5');

    expect(
      screen.getByTestId('contador-em_andamento').props.children
    ).toBe('3');

    expect(
      screen.getByTestId('contador-resolvido').props.children
    ).toBe('8');
  });

  test('TD08: apresenta as ocorrências recebidas', async () => {
    await render(
      <PainelAdministrativo {...ambiente()} />
    );

    expect(
      screen.getByText('Buraco na calçada')
    ).toBeTruthy();

    expect(
      screen.getByText('Fumaça próximo ao campus')
    ).toBeTruthy();

    expect(
      screen.getByText('Problema de iluminação')
    ).toBeTruthy();
  });

  test('TD08: permite filtrar ocorrências por status', async () => {
    const props = ambiente();

    await render(
      <PainelAdministrativo {...props} />
    );

    await fireEvent.press(
      screen.getByTestId('filtro-resolvido')
    );

    expect(props.onFiltrar).toHaveBeenCalledWith(
      'resolvido'
    );
  });

  test('TD08: permite remover o filtro selecionado', async () => {
    const props = ambiente({
      filtro: 'resolvido',
    });

    await render(
      <PainelAdministrativo {...props} />
    );

    await fireEvent.press(
      screen.getByTestId('filtro-todos')
    );

    expect(props.onFiltrar).toHaveBeenCalledWith(
      'todos'
    );
  });

  test('TD08: apresenta mensagem quando não existem ocorrências', async () => {
    await render(
      <PainelAdministrativo
        {...ambiente({
          ocorrencias: [],
          contagem: {
            aberta: 0,
            em_andamento: 0,
            resolvido: 0,
          },
        })}
      />
    );

    expect(
      screen.getByText('Nenhuma ocorrência encontrada.')
    ).toBeTruthy();
  });

  test('TD08: apresenta estado de carregamento', async () => {
    await render(
      <PainelAdministrativo
        {...ambiente({
          carregando: true,
        })}
      />
    );

    expect(
      screen.getByTestId('carregando-painel')
    ).toBeTruthy();
  });

  test('TD08: apresenta erro e permite tentar novamente', async () => {
    const props = ambiente({
      erro: 'Erro ao carregar ocorrências.',
    });

    await render(
      <PainelAdministrativo {...props} />
    );

    expect(
      screen.getByText('Erro ao carregar ocorrências.')
    ).toBeTruthy();

    await fireEvent.press(
      screen.getByText('Tentar novamente')
    );

    expect(
      props.onRecarregar
    ).toHaveBeenCalledTimes(1);
  });
});

describe('US8: alteração de status', () => {
  test('TD09: permite alterar de aberta para em andamento', async () => {
    const props = ambiente();

    await render(
      <PainelAdministrativo {...props} />
    );

    await fireEvent.press(
      screen.getByTestId('status-1-em_andamento')
    );

    expect(
      props.onAlterarStatus
    ).toHaveBeenCalledWith(
      '1',
      'em_andamento'
    );
  });

  test('TD09: permite resolver diretamente uma ocorrência aberta', async () => {
    const props = ambiente();

    await render(
      <PainelAdministrativo {...props} />
    );

    await fireEvent.press(
      screen.getByTestId('status-1-resolvido')
    );

    expect(
      props.onAlterarStatus
    ).toHaveBeenCalledWith(
      '1',
      'resolvido'
    );
  });

  test('TD09: permite resolver ocorrência em andamento', async () => {
    const props = ambiente();

    await render(
      <PainelAdministrativo {...props} />
    );

    await fireEvent.press(
      screen.getByTestId('status-2-resolvido')
    );

    expect(
      props.onAlterarStatus
    ).toHaveBeenCalledWith(
      '2',
      'resolvido'
    );
  });

  test('TD09: não permite retroceder o status', async () => {
    await render(
      <PainelAdministrativo {...ambiente()} />
    );

    expect(
      screen.queryByTestId('status-2-aberta')
    ).toBeNull();

    expect(
      screen.queryByTestId('status-3-aberta')
    ).toBeNull();

    expect(
      screen.queryByTestId('status-3-em_andamento')
    ).toBeNull();

    expect(
      screen.getByText('Problema de iluminação')
    ).toBeTruthy();
  });
});
