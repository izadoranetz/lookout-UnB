import { Text } from '../Tipografia';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import type { MapaProps } from './tipos';

// Página estática do próprio aplicativo. Apenas dados do mapa são transmitidos.
export default function MapaCampus(props: MapaProps) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const [pronto, setPronto] = useState(false);
  const enviar = useCallback(() => {
    if (typeof window === 'undefined') return;
    iframe.current?.contentWindow?.postMessage({
      tipo: 'dados-mapa',
      centro: props.centro,
      recentrar: props.recentrar,
      usuario: props.usuario,
      areas: props.areas.map(({ id, latitude, longitude, raioMetros }) => ({ id, latitude, longitude, raioMetros })),
      ocorrencias: props.ocorrencias.map(({ id, tipo, status, latitude, longitude }) => ({ id, tipo, status, latitude, longitude })),
    }, window.location.origin);
  }, [props.centro, props.recentrar, props.usuario, props.areas, props.ocorrencias]);

  useEffect(() => {
    const receber = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== iframe.current?.contentWindow) return;
      if (e.data?.tipo === 'pronto') {
        setPronto(true);
        enviar();
      }
      if (e.data?.tipo === 'selecionar' && props.ocorrencias.some(o => o.id === e.data.id)) {
        props.onSelecionar(e.data.id);
      }
    };
    window.addEventListener('message', receber);
    // Também cobre o caso em que a página estática terminou antes deste efeito.
    iframe.current?.contentWindow?.postMessage({ tipo: 'ping' }, window.location.origin);
    return () => window.removeEventListener('message', receber);
  }, [enviar, props.ocorrencias, props.onSelecionar]);

  useEffect(() => { if (pronto) enviar(); }, [pronto, enviar]);

  return (
    <View style={StyleSheet.absoluteFill}>
      {React.createElement('iframe', {
        ref: iframe,
        title: 'Mapa de ocorrências',
        src: '/mapa-campus.html?v=atlas-sentinel-2-localizacao',
        referrerPolicy: 'strict-origin-when-cross-origin',
        onLoad: () => iframe.current?.contentWindow?.postMessage({ tipo: 'ping' }, window.location.origin),
        style: { width: '100%', height: '100%', border: 0, backgroundColor: '#e8eef7' },
      })}
      {!pronto && <Text style={{ position: 'absolute', bottom: 8, left: 8, backgroundColor: 'white', padding: 8 }}>Carregando mapa — a lista continua disponível.</Text>}
    </View>
  );
}
