
import React from "react";

import TelaAdministrativa from "./TelaAdministrativa";

export interface TelaPainelAdminProps {
  token: string;
  onAbrirConfiguracoes: () => void;
}

export default function TelaPainelAdmin({
  token,
}: TelaPainelAdminProps) {
  return (
    <TelaAdministrativa token={token} />
  );
}
