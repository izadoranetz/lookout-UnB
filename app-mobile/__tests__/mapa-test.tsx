import React from 'react';
import { render,screen,waitFor } from '@testing-library/react-native';
import Mapa from '../src/app/index';
import { obterLocalizacao } from '../src/lib/localizacao';
jest.mock('expo-router',()=>({router:{push:jest.fn()},useFocusEffect:(fn:()=>void)=>jest.requireActual('react').useEffect(fn,[fn])}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaView:jest.requireActual('react-native').View}));
jest.mock('@expo/vector-icons',()=>({Ionicons:()=>null}));
jest.mock('../src/contexts/SessaoContext',()=>({useSessao:()=>({usuario:{nomeUsuario:'Maria',perfil:'usuario'},sair:jest.fn()})}));
jest.mock('../src/api/ocorrencias',()=>({ ...jest.requireActual('../src/api/ocorrencias'), configuracoes:jest.fn(async()=>({tipos:[],areas:[]})),listarOcorrencias:jest.fn(async()=>[]),notificacoes:jest.fn(async()=>({notifications:[]}))}));
jest.mock('../src/lib/localizacao',()=>({CAMPUS:{latitude:-15.76,longitude:-47.87},obterLocalizacao:jest.fn()}));
jest.mock('../src/components/mapa/MapaCampus',()=>({__esModule:true,default:({centro,usuario}:any)=>jest.requireActual('react').createElement(jest.requireActual('react-native').View,{testID:'mapa',accessibilityLabel:`${centro.latitude},${centro.longitude}:${!!usuario}`})}));
describe('Mapa',()=>{
 it('sem GPS usa o campus somente para consulta',async()=>{jest.mocked(obterLocalizacao).mockRejectedValueOnce(new Error('GPS negado'));await render(<Mapa/>);await waitFor(()=>expect(screen.getByTestId('mapa').props.accessibilityLabel).toBe('-15.76,-47.87:false'));expect(await screen.findByText(/GPS indisponível/)).toBeTruthy();});
 it('com GPS centraliza na localização real',async()=>{jest.mocked(obterLocalizacao).mockResolvedValueOnce({latitude:-15.8,longitude:-48});await render(<Mapa/>);await waitFor(()=>expect(screen.getByTestId('mapa').props.accessibilityLabel).toBe('-15.8,-48:true'));});
});
