// Tokens do guia de estilo do protótipo (Main.dc.html).
// Nenhuma tela deve usar cor, tamanho ou raio "solto": tudo vem daqui.

export const cores = {
  primaria: '#003070', // azul UnB: botões, links, item ativo
  verde: '#007008', // verde UnB: confirmar, sucesso, resolvido
  tinta: '#E8EEF7', // fundo de ícones e seleção
  primariaClara: '#DCE6F5',
  perigo: '#C62828', // sair, excluir, erros
  perigoFundo: '#FDECEC',
  perigoBorda: '#F3B9B9',
  texto: '#11181C',
  textoSecundario: '#5B6770',
  borda: '#D9DEE3',
  fundo: '#F4F6F8',
  superficie: '#FFFFFF',
} as const;

// Grade de 4
export const espaco = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const raio = {
  selo: 8,
  campo: 12,
  sheet: 20,
} as const;

export const alturas = {
  controle: 52, // botões e campos
  alvoToque: 44, // alvo de toque mínimo
} as const;

// No app usamos a fonte do sistema (SF Pro no iOS, Roboto no Android).
export const tipografia = {
  tituloTela: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  corpo: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  rotulo: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  secundario: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  dica: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
} as const;
