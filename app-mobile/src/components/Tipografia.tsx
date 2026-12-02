import React, { createContext, forwardRef, useContext } from 'react';
import { Text as TextoNativo, TextInput as CampoNativo, StyleSheet, type TextProps, type TextInputProps, type TextStyle, type StyleProp } from 'react-native';

// Fallback to native fonts until Expo has loaded the packaged families.
export const FontesProntas = createContext(false);
function fonte(style: StyleProp<TextStyle>, pronto: boolean, campo = false): TextStyle | undefined {
  if (!pronto) return undefined;
  const s = StyleSheet.flatten(style) || {};
  if (s.fontFamily || s.fontStyle === 'italic') return undefined;
  const peso = s.fontWeight === 'bold' ? 700 : Number(s.fontWeight) || 400;
  const titulo = !campo && (s.fontSize || 0) >= 20;
  const fontFamily = titulo
    ? (peso >= 700 ? 'SpaceGrotesk_700Bold' : peso >= 600 ? 'SpaceGrotesk_600SemiBold' : 'SpaceGrotesk_400Regular')
    : (peso >= 700 ? 'Manrope_700Bold' : peso >= 600 ? 'Manrope_600SemiBold' : peso >= 500 ? 'Manrope_500Medium' : 'Manrope_400Regular');
  // Each loaded face already encodes its weight, including on Android.
  return { fontFamily, fontWeight: 'normal' };
}
export const Text = forwardRef<React.ElementRef<typeof TextoNativo>, TextProps>(function Texto({style,...props},ref) {
  const pronto = useContext(FontesProntas);
  return <TextoNativo ref={ref} {...props} style={[style, fonte(style,pronto)]}/>;
});
export const TextInput = forwardRef<React.ElementRef<typeof CampoNativo>, TextInputProps>(function Campo({style,...props},ref) {
  const pronto = useContext(FontesProntas);
  return <CampoNativo ref={ref} {...props} style={[style, fonte(style,pronto,true)]}/>;
});
