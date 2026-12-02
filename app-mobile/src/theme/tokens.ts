// Lookout — Atlas + Sentinel. Paleta semântica do SKILL.md.
export const cores = {
  primaria: '#003070', verde: '#007008', tinta: '#E8EEF7', tintaBorda: '#C3D1E6',
  primariaClara: '#DCE6F5', perigo: '#C62828', perigoFundo: '#FDECEC', perigoBorda: '#F3B9B9',
  texto: '#11181C', textoSecundario: '#5B6770', borda: '#D9DEE3', fundo: '#F4F6F8',
  superficie: '#FFFFFF', localizacao: '#2F6FD0', desligado: '#8794A0',
  sobreposicao: 'rgba(17,24,28,0.48)', cartografia: '#17477E', cartografiaClara: '#B8CAE3',
  status: { aberta: {texto:'#B54708',fundo:'#FEF0C7'}, emAndamento:{texto:'#003070',fundo:'#DCE6F5'}, resolvido:{texto:'#007008',fundo:'#DDF1DE'} },
} as const;
export const espaco = { xs:4, sm:8, md:12, lg:16, xl:24, xxl:32, xxxl:48, hero:64 } as const;
export const raio = { selo:10, campo:16, sheet:28, pilula:28, dialogo:24, painel:22, botao:18, corte:7, icone:14 } as const;
export const alturas = { controle:52, alvoToque:44, compacto:40, cabecalho:64, flutuante:56 } as const;
export const tipografia = {
  tituloTela:{fontSize:30,lineHeight:38,fontWeight:'700'}, tituloSecao:{fontSize:22,lineHeight:30,fontWeight:'600'},
  corpo:{fontSize:16,lineHeight:24,fontWeight:'400'}, rotulo:{fontSize:14,lineHeight:20,fontWeight:'600'},
  secundario:{fontSize:14,lineHeight:20,fontWeight:'400'}, dica:{fontSize:12,lineHeight:16,fontWeight:'500'},
  destaque:{fontSize:32,lineHeight:40,fontWeight:'700'}, editorial:{fontSize:44,lineHeight:53,fontWeight:'700'},
  marca:{fontSize:25,lineHeight:32,fontWeight:'700'},
} as const;
export const layout = { desktop:1024, coluna:260, painel:344, leitura:860, admin:1240, autenticacao:440 } as const;
export const elevacao = { discreta:{shadowColor:cores.texto,shadowOpacity:0.08,shadowRadius:12,shadowOffset:{width:0,height:4},elevation:2} } as const;
export const opacidade = { desabilitado:0.5, pressionado:0.84 } as const;

// Contornos e relevo derivam das cores semânticas, não de novas cores de ação.
export const acabamento = {
  cantos: { borderRadius:raio.botao, borderTopRightRadius:raio.corte, borderBottomLeftRadius:raio.corte },
  cartao: { borderRadius:raio.painel, borderTopRightRadius:raio.corte },
  campo: { borderRadius:raio.campo, borderTopRightRadius:raio.corte },
  primario: { borderWidth:1, borderBottomWidth:4, borderColor:'#00234F', backgroundColor:cores.primaria, shadowColor:cores.primaria, shadowOpacity:0.15, shadowRadius:7, shadowOffset:{width:0,height:3}, elevation:2 },
  secundario: { borderWidth:1, borderBottomWidth:3, borderColor:cores.tintaBorda, backgroundColor:cores.superficie, shadowOpacity:0, elevation:0 },
  positivo: { borderWidth:1, borderBottomWidth:4, borderColor:'#005506', backgroundColor:cores.verde },
  perigo: { borderWidth:1, borderBottomWidth:3, borderColor:cores.perigo, backgroundColor:cores.superficie, shadowOpacity:0, elevation:0 },
  perigoSolido: { borderWidth:1, borderBottomWidth:4, borderColor:'#921D1D', backgroundColor:cores.perigo },
  pressionado: { transform:[{translateY:1}] as {translateY:number}[], shadowOpacity:0, elevation:0, opacity:0.90 },
  icone: { width:30,height:30,borderRadius:15,alignItems:'center',justifyContent:'center' },
  iconeClaro: 'rgba(255,255,255,0.18)',
} as const;
