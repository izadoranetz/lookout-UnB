import { configurarSessao } from '../../src/api/sessaoRuntime';
import { consultarEstatisticas } from '../../src/api/estatisticas';
afterEach(()=>{configurarSessao(null,null);jest.restoreAllMocks();});
it('estatísticas usa o JWT e invalida sessão expirada',async()=>{const expirou=jest.fn();configurarSessao('jwt-teste',expirou);const f=jest.spyOn(globalThis,'fetch').mockResolvedValue({status:401,ok:false} as Response);await expect(consultarEstatisticas({periodo:'mes'})).rejects.toMatchObject({name:'NaoAutenticadoError'});expect(f).toHaveBeenCalledWith(expect.stringContaining('/estatisticas?periodo=mes'),expect.objectContaining({headers:{Authorization:'Bearer jwt-teste'}}));expect(expirou).toHaveBeenCalledTimes(1);});
