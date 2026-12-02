const ocorrenciaService = require('../services/ocorrencias.service');
const gestao = require('../services/ocorrenciasGestao');
async function criar(request, response, next) {
  try {
    const ocorrencia = await ocorrenciaService.criar(request.body, request.user?.nomeUsuario ?? null, request.user?.id ?? null);
    response.status(201).json(gestao.publico(ocorrencia, request.user));
  } catch (error) { next(error); }
}
async function listar(request,response,next) { try { response.json(await gestao.listar(request.user,request.query)); } catch(e) { next(e); } }
async function detalhe(request,response,next) { try { response.json(await gestao.detalhe(request.params.id,request.user)); } catch(e) { next(e); } }
async function anexo(request,response,next) {
  try {
    const a = await gestao.anexo(request.params.id);
    response.json(a);
  } catch(e) { next(e); }
}
async function votar(request,response,next) { try { response.json(await gestao.votar(request.params.id,request.user,request.body?.valor)); } catch(e) { next(e); } }
async function excluir(request,response,next) { try { await gestao.excluir(request.params.id,request.user); response.status(204).end(); } catch(e) { next(e); } }
module.exports = { criar,listar,detalhe,anexo,votar,excluir };
