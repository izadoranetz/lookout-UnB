
import { StyleSheet } from "react-native";

export const cores = {
  primaria: "#003070",
  verde: "#007008",
  perigo: "#C62828",
  fundo: "#F4F6F8",
  superficie: "#FFFFFF",
  texto: "#11181C",
  textoSecundario: "#5B6770",
  borda: "#D9DEE3",
  tinta: "#E8EEF7",
};

export const estilos = StyleSheet.create({
  container: {
    gap: 16,
  },

  titulo: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    color: cores.texto,
  },

  card: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },

  nome: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "600",
    color: cores.texto,
  },

  descricao: {
    fontSize: 14,
    lineHeight: 20,
    color: cores.textoSecundario,
  },

  rotulo: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: cores.texto,
  },

  ativo: {
    fontSize: 14,
    fontWeight: "600",
    color: cores.verde,
  },

  inativo: {
    fontSize: 14,
    fontWeight: "600",
    color: cores.textoSecundario,
  },

  formulario: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },

  campo: {
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
    backgroundColor: cores.superficie,
  },

  acoes: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  botao: {
    minHeight: 52,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  botaoFlex: {
    flex: 1,
  },

  primario: {
    backgroundColor: cores.primaria,
  },

  secundario: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.primaria,
  },

  perigo: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.perigo,
  },

  confirmarPerigo: {
    backgroundColor: cores.perigo,
  },

  textoPrimario: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: cores.superficie,
  },

  textoSecundario: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: cores.primaria,
  },

  textoPerigo: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    color: cores.perigo,
  },

  erro: {
    fontSize: 14,
    lineHeight: 20,
    color: cores.perigo,
  },

  desabilitado: {
    opacity: 0.5,
  },

  confirmacao: {
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },

  vazio: {
    textAlign: "center",
    padding: 24,
    fontSize: 14,
    lineHeight: 20,
    color: cores.textoSecundario,
  },
});
