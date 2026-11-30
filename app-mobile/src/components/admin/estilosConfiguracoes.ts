import { StyleSheet } from "react-native";
import { cores, espaco, raio, alturas, tipografia, medidas } from "../../theme/admin";

export { cores };

export const estilos = StyleSheet.create({
  container: { gap: espaco.lg },
  titulo: { ...tipografia.tituloSecao, color: cores.texto },
  card: {
    backgroundColor: cores.superficie, borderWidth: medidas.borda,
    borderColor: cores.borda, borderRadius: raio.campo,
    padding: espaco.lg, gap: espaco.md,
  },
  nome: { ...tipografia.corpo, fontWeight: "600", color: cores.texto },
  descricao: { ...tipografia.secundario, color: cores.textoSecundario },
  rotulo: { ...tipografia.rotulo, color: cores.texto },
  ativo: { ...tipografia.rotulo, color: cores.verde },
  inativo: { ...tipografia.rotulo, color: cores.textoSecundario },
  formulario: {
    backgroundColor: cores.superficie, borderWidth: medidas.borda,
    borderColor: cores.borda, borderRadius: raio.campo,
    padding: espaco.xl, gap: espaco.md,
  },
  campo: {
    minHeight: alturas.controle, borderRadius: raio.campo,
    borderWidth: medidas.borda, borderColor: cores.borda,
    paddingHorizontal: espaco.md, paddingVertical: espaco.md,
    ...tipografia.corpo, color: cores.texto, backgroundColor: cores.superficie,
  },
  acoes: { flexDirection: "row", flexWrap: "wrap", gap: espaco.sm },
  botao: {
    minHeight: alturas.controle, borderRadius: raio.campo,
    paddingHorizontal: espaco.md, paddingVertical: espaco.md,
    alignItems: "center", justifyContent: "center",
  },
  botaoFlex: { flex: 1 },
  primario: { backgroundColor: cores.primaria },
  secundario: {
    backgroundColor: cores.superficie, borderWidth: medidas.borda, borderColor: cores.primaria,
  },
  perigo: {
    backgroundColor: cores.superficie, borderWidth: medidas.borda, borderColor: cores.perigo,
  },
  confirmarPerigo: { backgroundColor: cores.perigo },
  textoPrimario: { ...tipografia.rotulo, color: cores.superficie },
  textoSecundario: { ...tipografia.rotulo, color: cores.primaria },
  textoPerigo: { ...tipografia.rotulo, color: cores.perigo },
  erro: { ...tipografia.secundario, color: cores.perigo },
  desabilitado: { opacity: medidas.opacidadeDesabilitado },
  confirmacao: {
    backgroundColor: cores.fundo, borderWidth: medidas.borda,
    borderColor: cores.borda, borderRadius: raio.campo,
    padding: espaco.lg, gap: espaco.md,
  },
  vazio: { ...tipografia.secundario, textAlign: "center", padding: espaco.xl, color: cores.textoSecundario },
});
