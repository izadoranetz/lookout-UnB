const { erroHttp } = require('../lib/dados');
const repositorio = require('../repositories/ocorrencias.repository');
const configuracoes = require('../modules/admin/configuracoesBase');
const { lerAnexoPersistido } = require('../lib/anexos');
const { randomUUID } = require('node:crypto');
const eventos = require('../repositories/eventos.repository');
const disponivel = o => o && !o.excluida && !o.deleted && o.status !== 'excluida';
function status(o) { return o.status === 'em andamento' ? 'em_andamento' : o.status === 'resolvida' ? 'resolvido' : o.status || 'aberta'; }
function autor(o, u) { return !!u && (o.userId != null ? String(o.userId) === String(u.id) : !!o.nomeUsuario && o.nomeUsuario === u.nomeUsuario); }
function publico(o, u) {
  const { anexo, votos, ...resto } = o;
  delete resto.userId;
  const lista = Array.isArray(votos) ? votos : [];
  return { ...resto, status: status(o), statusAtualizadoEm: o.statusAtualizadoEm || o.criadaEm, meu: autor(o,u), anexo: anexo ? { mime: anexo.mime, tamanho: anexo.tamanho } : null, confirmacoes: lista.filter(v=>v.valor==='confirmar').length, negacoes: lista.filter(v=>v.valor==='negar').length, meuVoto: lista.find(v=>String(v.userId)===String(u?.id))?.valor || null };
}
async function registrarPesquisa(usuario, regiaoId) {
  if (!usuario) return;
  try { await eventos.criar({ id: randomUUID(), usuarioId: usuario.id, tipo: 'pesquisa', regiaoId, criadaEm: new Date().toISOString() }); }
  catch (e) { console.error('Falha ao registrar pesquisa:', e.message); }
}
async function listar(usuario, { escopo = 'todos', areaId, tipoId, status: filtro } = {}) {
  if (!['todos','mapa','minhas'].includes(escopo) || (filtro && !['aberta','em_andamento','resolvido'].includes(filtro))) throw erroHttp(400,'Filtro inválido');
  const lista = (await repositorio.listar()).filter(disponivel).filter(o =>
    (escopo !== 'mapa' || status(o) !== 'resolvido') && (escopo !== 'minhas' || autor(o,usuario)) && (!areaId || o.areaId === areaId) && (!tipoId || o.tipoId === tipoId) && (!filtro || status(o) === filtro));
  if (escopo === 'mapa') await registrarPesquisa(usuario, areaId);
  return lista.map(o=>publico(o,usuario));
}
async function obter(id) { const o = (await repositorio.listar()).find(item=>String(item.id)===String(id)); if(!disponivel(o)) throw erroHttp(404,'Ocorrência não disponível'); return o; }
async function detalhe(id, usuario) { return publico(await obter(id), usuario); }
async function anexo(id) { const o = await obter(id); if (!o.anexo) throw erroHttp(404,'Ocorrência sem anexo'); return lerAnexoPersistido(o.anexo); }
async function votar(id, usuario, valor) {
  if (!['confirmar','negar'].includes(valor)) throw erroHttp(400,'Voto inválido');
  const resultado = await repositorio.atualizar(id, o=>{
    if(!disponivel(o)) throw erroHttp(404,'Ocorrência não disponível');
    const votos = Array.isArray(o.votos) ? o.votos : [];
    const anterior = votos.find(v=>String(v.userId)===String(usuario.id));
    if(anterior?.valor === valor) return {alterada:false,ocorrencia:o};
    return {alterada:true,ocorrencia:{...o,votos:[...votos.filter(v=>String(v.userId)!==String(usuario.id)),{userId:String(usuario.id),valor}]}};
  });
  return publico(resultado.ocorrencia,usuario);
}
async function excluir(id, usuario) {
  await repositorio.atualizar(id,o=>{
    if(!disponivel(o)) throw erroHttp(404,'Ocorrência não disponível');
    const admin = usuario.perfil==='administrador' && (usuario.todasAreas===true||usuario.areasIds?.includes(o.areaId));
    if(!admin && !autor(o,usuario)) throw erroHttp(403,'Sem permissão para excluir');
    if(!admin && status(o)!=='aberta') throw erroHttp(409,'Somente ocorrências abertas podem ser excluídas pelo autor');
    return {alterada:true,ocorrencia:{...o,excluida:true,excluidaEm:new Date().toISOString()}};
  });
}
async function migrar() {
  const repositorioConfiguracoes = configuracoes.criarRepositorioConfiguracoesPadrao();
  const { tipos, areas } = await repositorioConfiguracoes.ler();
  const { criarServicoConfiguracoes } = require('../modules/admin/configuracoesAdmin');
  const servico = criarServicoConfiguracoes({repositorio:repositorioConfiguracoes});
  for (const o of await repositorio.listar()) {
    if (!disponivel(o)) continue;
    const alteracoes = {};
    if (!o.status || ['em andamento','resolvida'].includes(o.status)) alteracoes.status = status(o);
    if (!o.statusAtualizadoEm) alteracoes.statusAtualizadoEm = o.criadaEm;
    if (!o.tipoId) alteracoes.tipoId = tipos.find(t=>t.nome===o.tipo)?.id;
    if (!o.areaId) {
      try { alteracoes.areaId = (await servico.validarLocalizacao(o.latitude,o.longitude)).id; }
      catch(e) { if(e.statusCode !== 400) throw e; }
    }
    if (Object.values(alteracoes).some(v=>v!==undefined)) await repositorio.atualizar(o.id, atual=>({alterada:true,ocorrencia:{...atual,...Object.fromEntries(Object.entries(alteracoes).filter(([,v])=>v!==undefined))}}));
  }
  return areas.length;
}
module.exports = { publico, listar, detalhe, anexo, votar, excluir, migrar, disponivel };
