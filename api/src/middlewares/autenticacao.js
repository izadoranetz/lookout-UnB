const jwt = require('jsonwebtoken');
const { obterSegredo, revogada } = require('../lib/sessoes');
const repositorio = require('../repositories/usuarios.repository');
const { usuarioPublico } = require('../lib/usuarioPublico');
const PERFIL_ADMIN = 'administrador';
async function autenticarJwt(request, response, next) {
  const [esquema, token, extra] = (request.headers.authorization || '').split(' ');
  if (esquema !== 'Bearer' || !token || extra) return response.status(401).json({ error: 'Token ausente' });
  let payload;
  try { payload = jwt.verify(token, obterSegredo(), { algorithms: ['HS256'] }); }
  catch (erro) { return response.status(401).json({ error: erro.name === 'TokenExpiredError' ? 'Sessão expirada. Entre novamente.' : 'Token inválido' }); }
  try {
    if (typeof payload !== 'object' || !payload.id || !payload.jti || await revogada(payload.jti)) return response.status(401).json({ error: 'Sessão inválida' });
    const usuario = (await repositorio.listar()).find(u => String(u.id ?? u.nomeUsuario) === String(payload.id));
    if (!usuario || usuario.ativo === false) return response.status(401).json({ error: 'Sessão inválida' });
    request.auth = payload;
    request.user = await usuarioPublico(usuario);
    request.usuario = request.user;
    return next();
  } catch (erro) { return next(erro); }
}
function exigirPerfil(perfil) { return (request, response, next) => request.user?.perfil === perfil ? next() : response.status(403).json({ error: 'Acesso negado' }); }
module.exports = { autenticarJwt, exigirPerfil, PERFIL_ADMIN };
