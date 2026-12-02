import { Text } from '../Tipografia';
import React, { useState, useRef } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from "react-native";
import PainelAdministrativo from "./PainelAdministrativo";
import type { StatusOcorrencia } from "./PainelAdministrativo";
import { usePainelAdmin } from "../../hooks/admin/usePainelAdmin";
import { cores, espaco, raio, alturas, tipografia, medidas } from "../../theme/admin";

export interface TelaAdministrativaProps { token: string; onDetalhar?: (id: string) => void; }
interface AlteracaoPendente {
  id: string;
  descricao: string;
  statusAtual: StatusOcorrencia;
  novoStatus: StatusOcorrencia;
}
const ROTULOS: Record<StatusOcorrencia, string> = {
  aberta: "Aberta", em_andamento: "Em andamento", resolvido: "Resolvida",
};
const STATUS_VISUAL = {
  aberta: cores.status.aberta,
  em_andamento: cores.status.emAndamento,
  resolvido: cores.status.resolvido,
};

export default function TelaAdministrativa({ token, onDetalhar }: TelaAdministrativaProps) {
  return <ConteudoAdministrativo key={token} token={token} onDetalhar={onDetalhar} />;
}

function ConteudoAdministrativo({ token, onDetalhar }: TelaAdministrativaProps) {
  const estado = usePainelAdmin(token);
  const [alteracaoPendente, setAlteracaoPendente] = useState<AlteracaoPendente | null>(null);
  const confirmando = useRef(false);

  function solicitarAlteracao(id: string, novoStatus: StatusOcorrencia) {
    if (estado.alterandoId !== null || confirmando.current) return;
    const ocorrencia = estado.ocorrencias.find(item => item.id === id);
    if (!ocorrencia) return;
    setAlteracaoPendente({ id, descricao: ocorrencia.descricao, statusAtual: ocorrencia.status, novoStatus });
  }
  function cancelarAlteracao() { setAlteracaoPendente(null); }
  async function confirmarAlteracao() {
    if (!alteracaoPendente || estado.alterandoId !== null || confirmando.current) return;
    const { id, novoStatus } = alteracaoPendente;
    confirmando.current = true;
    setAlteracaoPendente(null);
    try { await estado.onAlterarStatus(id, novoStatus); }
    finally { confirmando.current = false; }
  }

  return (
    <View style={styles.container}>
      {estado.erroAlteracao && (
        <View style={styles.avisoErro} accessibilityRole="alert">
          <Text style={styles.textoErro}>{estado.erroAlteracao}</Text>
        </View>
      )}
      {estado.alterandoId !== null && (
        <View style={styles.avisoCarregamento}>
          <ActivityIndicator size="small" color={cores.primaria} />
          <Text style={styles.textoCarregamento}>Atualizando ocorrência...</Text>
        </View>
      )}
      <PainelAdministrativo
        ocorrencias={estado.ocorrencias} contagem={estado.contagem} filtro={estado.filtro}
        carregando={estado.carregando} erro={estado.erro} onFiltrar={estado.onFiltrar}
        onRecarregar={estado.onRecarregar} onAlterarStatus={solicitarAlteracao} onDetalhar={onDetalhar}
      />
      <Modal visible={alteracaoPendente !== null} transparent animationType="fade" onRequestClose={cancelarAlteracao}>
        {alteracaoPendente && (
          <View style={styles.sobreposicao}>
            <View style={styles.dialogo} accessibilityViewIsModal>
              <Text style={styles.titulo} accessibilityRole="header">Confirmar alteração de status</Text>
              <Text style={styles.mensagem}>Deseja realmente alterar o status desta ocorrência?</Text>
              <View style={styles.resumo}>
                <Text style={styles.descricao}>{alteracaoPendente.descricao}</Text>
                <View style={styles.transicao}>
                  <Selo status={alteracaoPendente.statusAtual} />
                  <Text style={styles.seta}>→</Text>
                  <Selo status={alteracaoPendente.novoStatus} />
                </View>
              </View>
              <Text style={styles.observacao}>Essa alteração não poderá ser revertida.</Text>
              <View style={styles.botoes}>
                <Pressable testID="cancelar-alteracao" accessibilityRole="button" onPress={cancelarAlteracao} style={[styles.botao, styles.botaoCancelar]}>
                  <Text style={styles.textoCancelar}>Cancelar</Text>
                </Pressable>
                <Pressable testID="confirmar-alteracao" accessibilityRole="button" onPress={() => { void confirmarAlteracao(); }} style={[styles.botao, styles.botaoConfirmar]}>
                  <Text style={styles.textoConfirmar}>Confirmar</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      </Modal>
    </View>
  );
}

function Selo({ status }: { status: StatusOcorrencia }) {
  const visual = STATUS_VISUAL[status];
  return (
    <View style={[styles.selo, { backgroundColor: visual.fundo }]}>
      <View style={[styles.ponto, { backgroundColor: visual.texto }]} />
      <Text style={[styles.textoSelo, { color: visual.texto }]}>{ROTULOS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  avisoErro: { backgroundColor: cores.perigoFundo, borderWidth: medidas.borda, borderColor: cores.perigo, borderRadius: raio.campo, padding: espaco.md, marginHorizontal: espaco.lg, marginTop: espaco.lg },
  textoErro: { ...tipografia.secundario, color: cores.perigo },
  avisoCarregamento: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: espaco.sm, padding: espaco.md },
  textoCarregamento: { ...tipografia.secundario, color: cores.primaria },
  sobreposicao: { flex: 1, backgroundColor: cores.sobreposicao, justifyContent: "center", alignItems: "center", padding: espaco.xl },
  dialogo: { width: "100%", maxWidth: medidas.dialogoLargura, backgroundColor: cores.superficie, borderRadius: medidas.dialogoRaio, padding: espaco.xl, gap: espaco.lg },
  titulo: { ...tipografia.tituloSecao, color: cores.texto },
  mensagem: { ...tipografia.corpo, color: cores.textoSecundario },
  resumo: { backgroundColor: cores.fundo, borderRadius: raio.campo, padding: espaco.lg, gap: espaco.md },
  descricao: { ...tipografia.corpo, fontWeight: "600", color: cores.texto },
  transicao: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: espaco.sm },
  selo: { minHeight: medidas.seloStatus, borderRadius: raio.selo, paddingHorizontal: espaco.sm, paddingVertical: espaco.xs, flexDirection: "row", alignItems: "center", gap: espaco.xs },
  ponto: { width: medidas.pontoStatus, height: medidas.pontoStatus, borderRadius: raio.pilula },
  textoSelo: { ...tipografia.dica },
  seta: { ...tipografia.tituloSecao, color: cores.textoSecundario },
  observacao: { ...tipografia.secundario, color: cores.textoSecundario },
  botoes: { flexDirection: "row", gap: espaco.md },
  botao: { flex: 1, minHeight: alturas.controle, borderRadius: raio.campo, alignItems: "center", justifyContent: "center", padding: espaco.md },
  botaoCancelar: { backgroundColor: cores.superficie },
  botaoConfirmar: { backgroundColor: cores.primaria },
  textoCancelar: { ...tipografia.rotulo, color: cores.primaria },
  textoConfirmar: { ...tipografia.rotulo, color: cores.superficie },
});
