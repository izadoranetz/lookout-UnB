import { cores as coresBase, espaco, raio } from "./tokens";
import { cores as coresLogin, alturas, tipografia as tipografiaBase } from "./index";

// Complementos exclusivos do módulo administrativo.
export const cores = {
  ...coresBase,
  perigoFundo: coresLogin.perigoFundo,
  sobreposicao: "rgba(0, 0, 0, 0.5)",
};

export { espaco, raio, alturas };

export const tipografia = {
  ...tipografiaBase,
  tituloSecao: { fontSize: 20, lineHeight: 26, fontWeight: "600" },
  destaque: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
} as const;

export const medidas = {
  borda: 1,
  seloStatus: 24,
  pontoStatus: 8,
  dialogoLargura: 440,
  dialogoRaio: 16,
  opacidadeDesabilitado: 0.5,
} as const;
