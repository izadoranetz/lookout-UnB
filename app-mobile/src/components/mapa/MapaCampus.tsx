import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Marker, Circle } from 'react-native-maps';
import type { MapaProps } from './tipos';
import { cores } from '../../theme';
export default function MapaCampus({centro,recentrar,usuario,ocorrencias,areas,onSelecionar}:MapaProps){
  const mapa=useRef<MapView>(null);
  useEffect(()=>{mapa.current?.animateToRegion({...centro,latitudeDelta:.045,longitudeDelta:.045},400);},[centro.latitude,centro.longitude,recentrar]);
  return <MapView ref={mapa} style={StyleSheet.absoluteFill} initialRegion={{...centro,latitudeDelta:.045,longitudeDelta:.045}} showsUserLocation={!!usuario} showsMyLocationButton={!!usuario}>
    {areas.map(a=><Circle key={a.id} center={{latitude:a.latitude,longitude:a.longitude}} radius={a.raioMetros} strokeColor="#00307088" fillColor="#00307010" strokeWidth={1}/>)}
    {ocorrencias.filter(o=>o.latitude!==null&&o.longitude!==null).map(o=><Marker key={o.id} coordinate={{latitude:o.latitude!,longitude:o.longitude!}} title={o.tipo} description={o.descricao} pinColor={o.status==='em_andamento'?cores.status.emAndamento.texto:o.status==='resolvido'?cores.status.resolvido.texto:cores.status.aberta.texto} onPress={()=>onSelecionar(o.id)}/>)}
  </MapView>;
}
