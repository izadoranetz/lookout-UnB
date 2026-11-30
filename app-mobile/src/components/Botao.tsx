import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { alturas, cores, raio } from '../theme';

interface BotaoProps {
  titulo: string;
  onPress?: () => void;
  desabilitado?: boolean;
  carregando?: boolean;
}

/** Botão primário: uma ação principal por tela (altura 52, raio 12). */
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
        desabilitado ? estilos.desabilitado : null,
        pressed ? estilos.pressionado : null,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={cores.superficie} />
      ) : (
        <Text style={estilos.texto}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    height: alturas.controle,
    borderRadius: raio.campo,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  desabilitado: {
    opacity: 0.5,
  },
  pressionado: {
    opacity: 0.85,
  },
  texto: {
    color: cores.superficie,
    fontSize: 16,
    fontWeight: '600',
  },
});
