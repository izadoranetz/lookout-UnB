const { criarRepositorioConfiguracoesPadrao } = require('../modules/admin/configuracoesBase');
async function usuarioPublico(usuario) {
  const perfil = usuario.perfil || 'usuario';
  const todasAreas = perfil === 'administrador' && usuario.todasAreas === true;
  const areasIds = perfil !== 'administrador' ? [] : todasAreas ? (await criarRepositorioConfiguracoesPadrao().ler()).areas.map(a=>a.id) : Array.isArray(usuario.areasIds)?usuario.areasIds:[];
  return {id:usuario.id??usuario.nomeUsuario,nomeUsuario:usuario.nomeUsuario,email:usuario.email,perfil,areasIds,todasAreas};
}
module.exports={usuarioPublico};
