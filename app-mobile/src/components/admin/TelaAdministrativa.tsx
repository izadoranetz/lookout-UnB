
import React from "react";

import PainelAdministrativo from "./PainelAdministrativo";

import {
  usePainelAdmin,
} from "../../hooks/admin/usePainelAdmin";

export interface TelaAdministrativaProps {
  token: string;
}

export default function TelaAdministrativa({
  token,
}: TelaAdministrativaProps) {
  const estado = usePainelAdmin(token);

  return (
    <PainelAdministrativo {...estado} />
  );
}
