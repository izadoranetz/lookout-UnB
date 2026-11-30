
import type {
  EstadoConfiguracoesAdmin,
} from "../../hooks/admin/useConfiguracoesAdmin";

export type GerenciarTiposProps = Pick<
  EstadoConfiguracoesAdmin,
  | "tipos"
  | "salvando"
  | "onCriarTipo"
  | "onEditarTipo"
  | "onDesativarTipo"
>;

export default function GerenciarTipos(
  _props: GerenciarTiposProps
) {
  return null;
}
