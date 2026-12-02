import { Text } from './Tipografia';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores, raio } from '../theme';

interface AvisoTelaProps {
  mensagem: string;
}

/** Aviso de erro no topo do formulário (ex.: "E-mail ou senha inválidos"). */
export function AvisoTela({ mensagem }: AvisoTelaProps) {
  return (
    <View style={estilos.aviso} accessibilityRole="alert">
      <View style={estilos.icone}>
        <Ionicons name="alert-circle-outline" size={20} color={cores.perigo} />
      </View>
      <Text style={estilos.texto}>{mensagem}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: cores.perigoBorda,
    borderRadius: raio.campo,
    backgroundColor: cores.perigoFundo,
  },
  icone: {
    marginTop: 1,
  },
  texto: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: cores.texto,
  },
});
