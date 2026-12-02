import { StyleSheet } from "react-native";
import { cores, espaco, raio, alturas, tipografia, medidas, acabamento } from "../../theme/admin";

export { cores };

export const estilos = StyleSheet.create({
  container: { gap: espaco.lg },
  titulo: { ...tipografia.tituloSecao, color: cores.texto },
  card: {
    backgroundColor: cores.superficie, borderWidth: medidas.borda,
    borderColor: cores.borda, ...acabamento.cartao,
    padding: espaco.lg, gap: espaco.md,
  },
  nome: { ...tipografia.corpo, fontWeight: "600", color: cores.texto },
  descricao: { ...tipografia.secundario, color: cores.textoSecundario },
  rotulo: { ...tipografia.rotulo, color: cores.texto },
  ativo: { ...tipografia.rotulo, color: cores.verde },
  inativo: { ...tipografia.rotulo, color: cores.textoSecundario },
  formulario: {
    backgroundColor: cores.superficie, borderWidth: medidas.borda,
    borderColor: cores.borda, ...acabamento.cartao,
    padding: espaco.xl, gap: espaco.md,
  },
  campo: {
    minHeight: alturas.controle, ...acabamento.campo,
    borderWidth: medidas.borda, borderColor: cores.borda,
    paddingHorizontal: espaco.md, paddingVertical: espaco.md,
    ...tipografia.corpo, color: cores.texto, backgroundColor: cores.superficie,
  },
  acoes: { flexDirection: "row", flexWrap: "wrap", gap: espaco.sm },
  botao: {
    minHeight: alturas.controle, ...acabamento.cantos,
    paddingHorizontal: espaco.md, paddingVertical: espaco.md,
    alignItems: "center", justifyContent: "center",
  },
  botaoFlex: { flex: 1 },
  primario: acabamento.primario,
  secundario: {
    ...acabamento.secundario, borderColor: cores.primaria,
  },
  perigo: {
    ...acabamento.perigo,
  },
  confirmarPerigo: acabamento.perigoSolido,
  textoPrimario: { ...tipografia.rotulo, color: cores.superficie },
  textoSecundario: { ...tipografia.rotulo, color: cores.primaria },
  textoPerigo: { ...tipografia.rotulo, color: cores.perigo },
  erro: { ...tipografia.secundario, color: cores.perigo },
  desabilitado: { opacity: medidas.opacidadeDesabilitado },
  confirmacao: {
    backgroundColor: cores.fundo, borderWidth: medidas.borda,
    borderColor: cores.borda, ...acabamento.cartao,
    padding: espaco.lg, gap: espaco.md,
  },
  vazio: { ...tipografia.secundario, textAlign: "center", padding: espaco.xl, color: cores.textoSecundario },
});
