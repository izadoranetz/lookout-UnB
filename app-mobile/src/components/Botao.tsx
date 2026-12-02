import { Text } from './Tipografia';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { acabamento, alturas, cores, espaco, tipografia, opacidade } from '../theme';

interface BotaoProps {
  titulo: string;
  onPress?: () => void;
  desabilitado?: boolean;
  carregando?: boolean;
}

/** Botão primário: uma ação principal por tela (altura mínima 52, cantos Atlas). */
export function Botao({ titulo, onPress, desabilitado, carregando }: BotaoProps) {
  const bloqueado = desabilitado || carregando;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!bloqueado, busy: !!carregando }}
      onPress={onPress}
      disabled={bloqueado}
      style={({ pressed }) => [
        estilos.botao,
        bloqueado ? estilos.desabilitado : null,
        pressed ? estilos.pressionado : null,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={cores.superficie} />
      ) : (
        <><Text style={estilos.texto}>{titulo}</Text><View style={estilos.sinal}><Ionicons name="arrow-forward" size={17} color={cores.superficie}/></View></>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    minHeight: alturas.controle,
    ...acabamento.cantos,
    ...acabamento.primario,
    paddingHorizontal: espaco.lg,
    paddingVertical: espaco.sm,
    flexDirection: 'row',
    gap: espaco.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desabilitado: {
    opacity: opacidade.desabilitado,
  },
  pressionado: {
    ...acabamento.pressionado,
  },
  texto: {
    color: cores.superficie,
    ...tipografia.rotulo,
    fontWeight: '700',
    textAlign: 'center',
    flex: 1,
  },
  sinal: {...acabamento.icone,backgroundColor:acabamento.iconeClaro},
});
