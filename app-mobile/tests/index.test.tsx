import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import Registrar from '../src/app/registrar';
import Minhas from '../src/app/minhas';
import { configuracoes, criarOcorrencia, listarOcorrencias } from '../src/api/ocorrencias';
import { obterLocalizacao } from '../src/lib/localizacao';
import { selecionarMidia } from '../src/lib/midia';
jest.mock('expo-router',()=>({router:{push:jest.fn(),replace:jest.fn(),back:jest.fn(),canGoBack:()=>true},useFocusEffect:(fn:()=>void)=>jest.requireActual('react').useEffect(fn,[fn])}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaView:jest.requireActual('react-native').View}));
jest.mock('@expo/vector-icons',()=>({Ionicons:()=>null}));
jest.mock('../src/lib/localizacao',()=>({obterLocalizacao:jest.fn()}));
jest.mock('../src/lib/midia',()=>({selecionarMidia:jest.fn()}));
jest.mock('../src/api/ocorrencias',()=>({ ...jest.requireActual('../src/api/ocorrencias'), configuracoes:jest.fn(),criarOcorrencia:jest.fn(),listarOcorrencias:jest.fn()}));
const o={id:'ocorrencia-1',tipo:'Limpeza',descricao:'Lixo acumulado',latitude:-15.76,longitude:-47.87,criadaEm:'2026-11-29T19:06:38Z',status:'aberta' as const};
beforeEach(()=>{jest.clearAllMocks();jest.mocked(configuracoes).mockResolvedValue({tipos:[{id:'t1',nome:'Limpeza',ativo:true}],areas:[]});jest.mocked(obterLocalizacao).mockResolvedValue({latitude:-15.76,longitude:-47.87});jest.mocked(criarOcorrencia).mockResolvedValue(o);jest.mocked(listarOcorrencias).mockResolvedValue([]);});
async function preencher(){await render(<Registrar/>);await fireEvent.press(await screen.findByText('Limpeza'));await fireEvent.changeText(screen.getByLabelText('Descrição'),'  Lixo acumulado  ');await screen.findByText(/GPS obtido/);}
async function confirmar(){await fireEvent.press(screen.getByText('Salvar ocorrência'));await fireEvent.press(screen.getByText('Confirmar'));}
describe('Registro de ocorrências',()=>{
 it('carrega tipos reais e não envia formulário incompleto',async()=>{await render(<Registrar/>);await screen.findByText('Limpeza');expect(screen.queryByText('Infraestrutura')).toBeNull();expect(screen.getByRole('button',{name:'Salvar ocorrência'})).toBeDisabled();expect(criarOcorrencia).not.toHaveBeenCalled();});
 it('registra com GPS e sem anexo quando confirmado',async()=>{await preencher();await confirmar();await waitFor(()=>expect(criarOcorrencia).toHaveBeenCalledWith({tipo:'Limpeza',descricao:'Lixo acumulado',latitude:-15.76,longitude:-47.87}));expect(router.replace).toHaveBeenCalledWith({pathname:'/ocorrencia/[id]',params:{id:o.id}});});
 it('inclui anexo opcional escolhido',async()=>{const anexo={mime:'image/jpeg',base64:'/9j/'};jest.mocked(selecionarMidia).mockResolvedValueOnce(anexo);await preencher();await fireEvent.press(screen.getByText('Escolher foto ou vídeo'));await screen.findByText('Remover anexo');await confirmar();await waitFor(()=>expect(criarOcorrencia).toHaveBeenCalledWith(expect.objectContaining({anexo})));});
 it('GPS negado impede registro; não usa coordenadas padrão',async()=>{jest.mocked(obterLocalizacao).mockRejectedValueOnce(new Error('GPS negado'));await render(<Registrar/>);await fireEvent.press(await screen.findByText('Limpeza'));await fireEvent.changeText(screen.getByLabelText('Descrição'),'Teste');await screen.findByText('GPS negado');expect(screen.getByRole('button',{name:'Salvar ocorrência'})).toBeDisabled();expect(criarOcorrencia).not.toHaveBeenCalled();});
 it('mostra erro da API e permite nova tentativa',async()=>{jest.mocked(criarOcorrencia).mockRejectedValueOnce(new Error('Localização fora das áreas permitidas'));await preencher();await confirmar();expect(await screen.findByText('Localização fora das áreas permitidas')).toBeTruthy();expect(router.replace).not.toHaveBeenCalled();});
});
describe('Histórico pessoal',()=>{
 it('lista apenas as ocorrências retornadas pelo escopo pessoal',async()=>{jest.mocked(listarOcorrencias).mockResolvedValueOnce([o]);await render(<Minhas/>);expect(await screen.findByText('Lixo acumulado')).toBeTruthy();expect(listarOcorrencias).toHaveBeenCalledWith('minhas');});
 it('exibe estado vazio',async()=>{await render(<Minhas/>);expect(await screen.findByText('Nenhuma ocorrência encontrada.')).toBeTruthy();});
 it('exibe erro e recarrega a lista',async()=>{jest.mocked(listarOcorrencias).mockRejectedValueOnce(new Error('Serviço indisponível')).mockResolvedValueOnce([o]);await render(<Minhas/>);await screen.findByText('Serviço indisponível');await fireEvent.press(screen.getByText('Tentar novamente'));expect(await screen.findByText('Lixo acumulado')).toBeTruthy();});
});
