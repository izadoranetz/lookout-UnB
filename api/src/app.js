const fs = require('node:fs');
const path = require('node:path');
const cors = require('cors');
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const ocorrenciaRoutes = require('./routes/ocorrencias.routes');
const usuariosRoutes = require('./routes/usuarios.routes');
const estatisticasRoutes = require('./routes/estatisticas.routes');
const authRoutes = require('./routes/auth.routes');
const { autenticarJwt, exigirPerfil, PERFIL_ADMIN } = require('./middlewares/autenticacao');
const { revogar } = require('./lib/sessoes');
const ocorrenciaRepository = require('./repositories/ocorrencias.repository');
const { criarModuloAdmin } = require('./modules/admin/adminModule');
const { criarRepositorioConfiguracoesPadrao } = require('./modules/admin/configuracoesBase');
const notificacoes = require('./modules/notifications');
const openApiSpec = YAML.parse(fs.readFileSync(path.join(__dirname,'../openapi.yaml'),'utf8'));
function exigirUsuario(req,res,next) {
  if (!req.user?.id) return res.status(401).json({error:'Não autenticado'});
  req.usuario = req.user;
  next();
}
function criarApp({ autenticar = autenticarJwt } = {}) {
  if (typeof autenticar !== 'function') throw new TypeError('Middleware inválido');
  const app = express();
  const autenticacao = express.Router();
  autenticacao.use(autenticar, exigirUsuario);
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json({limit:'15mb'}));
  app.get('/api-docs.json', (_req,res)=>res.json(openApiSpec));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.get('/health', (_req,res)=>res.json({status:'ok'}));
  app.use('/auth',authRoutes);
  app.get('/auth/me',autenticacao,(req,res)=>res.json({usuario:req.user}));
  app.post('/auth/logout',autenticacao,async(req,res)=>{ if(req.auth) await revogar(req.auth); res.status(204).end(); });
  app.use('/usuarios',usuariosRoutes);
  app.use('/ocorrencias',autenticacao,ocorrenciaRoutes);
  app.get('/configuracoes',autenticacao,async(_req,res)=>{
    const dados = await criarRepositorioConfiguracoesPadrao().ler();
    res.json({ tipos:dados.tipos.filter(t=>t.ativo), areas:dados.areas.filter(a=>a.ativo) });
  });
  app.use('/estatisticas',autenticacao);
  app.use('/admin/relatorio',autenticacao,exigirPerfil(PERFIL_ADMIN));
  app.use(estatisticasRoutes);
  const admin = criarModuloAdmin({repositorioOcorrencias:ocorrenciaRepository,notificar:notificacoes.notifyStatusChange,autenticar:exigirPerfil(PERFIL_ADMIN)});
  app.use('/admin',autenticacao,admin.router);
  app.use(['/me','/occurrences'],autenticacao);
  app.use(notificacoes.router);
  app.use((_req,res)=>res.status(404).json({error:'Rota não encontrada'}));
  app.use((e,_req,res,_next)=>{
    const status = e.type==='entity.too.large' ? 413 : (e.statusCode || e.status || 500);
    if(status>=500) console.error(e);
    res.status(status).json({error:status===413?'Anexo ou requisição muito grande':status>=500?'Erro interno do servidor':e.type==='entity.parse.failed'?'JSON inválido':e.message});
  });
  return app;
}
const app = criarApp();
module.exports = app;
module.exports.criarApp = criarApp;
