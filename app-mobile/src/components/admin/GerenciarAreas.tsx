
import type {
  EstadoConfiguracoesAdmin,
} from "../../hooks/admin/useConfiguracoesAdmin";

export type GerenciarAreasProps = Pick<
  EstadoConfiguracoesAdmin,
  | "areas"
  | "salvando"
  | "onCriarArea"
  | "onEditarArea"
  | "onRemoverArea"
>;

export default function GerenciarAreas(
  _props: GerenciarAreasProps
) {
  return null;
}
