import { Text, TextInput } from './Tipografia';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInputProps,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { alturas, cores, espaco, tipografia, acabamento } from '../theme';

interface CampoProps extends TextInputProps {
  rotulo: string;
  /** Texto de apoio abaixo do campo (some quando há erro). */
  dica?: string;
  /** Mensagem de erro do campo: borda vermelha de 2px, ícone e texto. */
  erro?: string;
  /** Campo de senha, com botão de mostrar/ocultar. */
  senha?: boolean;
}

export function Campo({ rotulo, dica, erro, senha, style, ...resto }: CampoProps) {
  const [oculta, setOculta] = useState(true);
  const [foco, setFoco] = useState(false);

  return (
    <View style={estilos.grupo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>

      <View>
        <TextInput
          {...resto}
          onFocus={(e) => { setFoco(true); resto.onFocus?.(e); }}
          onBlur={(e) => { setFoco(false); resto.onBlur?.(e); }}
          secureTextEntry={senha ? oculta : resto.secureTextEntry}
          placeholderTextColor={cores.textoSecundario}
          accessibilityLabel={rotulo}
          style={[
            estilos.input,
            senha ? estilos.inputComOlho : null,
            foco ? estilos.inputFoco : null,
            erro ? estilos.inputErro : null,
            style,
          ]}
        />

        {senha ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={oculta ? 'Mostrar senha' : 'Ocultar senha'}
            onPress={() => setOculta((valor) => !valor)}
            style={estilos.olho}
          >
            <Ionicons
              name={oculta ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={cores.textoSecundario}
            />
          </Pressable>
        ) : null}
      </View>

      {erro ? (
        <View style={estilos.linhaErro} accessibilityRole="alert">
          <Ionicons name="alert-circle-outline" size={14} color={cores.perigo} />
          <Text style={estilos.erro}>{erro}</Text>
        </View>
      ) : dica ? (
        <Text style={estilos.dica}>{dica}</Text>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: {
    gap: 6,
  },
  rotulo: {
    ...tipografia.rotulo,
    color: cores.texto,
  },
  input: {
    height: alturas.controle,
    borderWidth: 1.5,
    borderBottomWidth: 2,
    borderColor: cores.borda,
    ...acabamento.campo,
    paddingHorizontal: espaco.lg,
    fontSize: 16,
    color: cores.texto,
    backgroundColor: cores.superficie,
  },
  inputComOlho: {
    paddingRight: 56,
  },
  inputFoco: { borderColor: cores.primaria, borderWidth: 2, backgroundColor: cores.tinta },
  inputErro: {
    borderWidth: 2,
    borderColor: cores.perigo,
  },
  olho: {
    position: 'absolute',
    right: 4,
    top: 4,
    width: alturas.alvoToque,
    height: alturas.alvoToque,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linhaErro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  erro: {
    ...tipografia.dica,
    color: cores.perigo,
  },
  dica: {
    ...tipografia.dica,
    color: cores.textoSecundario,
  },
});
