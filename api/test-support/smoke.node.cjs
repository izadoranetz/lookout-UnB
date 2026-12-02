// Teste funcional sem dependências externas; executado com Node >=22.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const { randomUUID,scryptSync }=require('node:crypto');
const usuarios=require('../src/repositories/usuarios.repository');
const cadastro=require('../src/services/usuarios.service');
const ocorrencias=require('../src/repositories/ocorrencias.repository');
const {criarServicoOcorrencias}=require('../src/services/ocorrencias.service');
const gestao=require('../src/services/ocorrenciasGestao');
const {criarRepositorioConfiguracoesPadrao}=require('../src/modules/admin/configuracoesBase');
const {criarServicoConfiguracoes}=require('../src/modules/admin/configuracoesAdmin');
const {criarServicoAdmin}=require('../src/modules/admin/ocorrenciasAdmin');
const {createMemoryStore}=require('../src/modules/notifications/jsonStore');
const {createFollowService}=require('../src/modules/notifications/followService');
const {createPreferencesService}=require('../src/modules/notifications/preferencesService');
const {createNotificationService}=require('../src/modules/notifications/notificationService');
const {createOccurrenceLookup}=require('../src/modules/notifications/occurrenceLookup');
const estatisticas=require('../src/services/estatisticas.service');
const {revogada,revogar}=require('../src/lib/sessoes');
const {validarAnexo}=require('../src/lib/anexos');
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWZ0AAAAASUVORK5CYII=';
test('Lookout UnB: fluxo de negócio, persistência real e autorização de domínio',async t=>{
 const pasta=await fs.mkdtemp(path.join(os.tmpdir(),'lookout-smoke-'));const anterior=process.env.DATA_DIR;process.env.DATA_DIR=pasta;
 try {
  await fs.writeFile(path.join(pasta,'tipos.json'),JSON.stringify(['Iluminação','Limpeza']));
  await fs.writeFile(path.join(pasta,'areas.json'),JSON.stringify([{id:'darcy',nome:'Darcy',centro:{latitude:-15.76,longitude:-47.87},raioM:2500}]));
  const cfg=criarServicoConfiguracoes({repositorio:criarRepositorioConfiguracoesPadrao()});
  const store=createMemoryStore();const n=createNotificationService({store,sendPush:async()=>{}});const f=createFollowService({store,getOccurrence:createOccurrenceLookup(ocorrencias)});const pref=createPreferencesService({store});
  const svc=criarServicoOcorrencias({repositorio:ocorrencias,usuarioRepository:usuarios,configuracoes:cfg,notificarNovaOcorrencia:n.notifyNewOccurrence});
  let autor,leitor,admin,o;
  await t.test('cadastro real, hash scrypt e proteção contra duplicidade concorrente',async()=>{
   autor=await cadastro.criar({nomeUsuario:'autor',email:'autor@example.com',senha:'Senha1234',perfil:'administrador'});
   leitor=await cadastro.criar({nomeUsuario:'leitor',email:'leitor@example.com',senha:'Senha1234'});
   admin={...leitor,perfil:'administrador',areasIds:['darcy']};assert.equal(autor.perfil,'usuario');assert.equal(autor.senhaHash,undefined);
   const salvo=(await usuarios.listar()).find(u=>u.id===autor.id);const [salt,hash]=salvo.senhaHash.split(':');assert.equal(scryptSync('Senha1234',salt,64).toString('hex'),hash);
   const resultados=await Promise.allSettled([cadastro.criar({nomeUsuario:'dup',email:'dup@example.com',senha:'Senha1234'}),cadastro.criar({nomeUsuario:'dup',email:'dup@example.com',senha:'Senha1234'})]);assert.equal(resultados.filter(r=>r.status==='fulfilled').length,1);
  });
  await t.test('configuração ativa, localização obrigatória e anexo validado',async()=>{
   await pref.save(leitor.id,{types:['Iluminação'],center:{lat:-15.76,lng:-47.87},radiusKm:3});
   const entrada={tipo:'Iluminação',descricao:'Lâmpada apagada',latitude:-15.76,longitude:-47.87};
   await assert.rejects(svc.criar({...entrada,latitude:0},autor.nomeUsuario,autor.id),{statusCode:400});
   assert.throws(()=>validarAnexo({base64:'aGVsbG8='}),{statusCode:400});
   o=await svc.criar({...entrada,anexo:{base64:PNG}},autor.nomeUsuario,autor.id);assert.equal(o.areaId,'darcy');assert.equal(o.status,'aberta');assert.equal(o.anexo.mime,'image/png');assert.equal(o.anexo.base64,undefined);
   assert.equal((await gestao.anexo(o.id)).base64,PNG);assert.equal((await n.listForUser(leitor.id)).length,1);
  });
  await t.test('mapa, histórico pessoal e votação idempotente',async()=>{
   assert.equal((await gestao.listar(autor,{escopo:'minhas'})).length,1);assert.equal((await gestao.listar(leitor,{escopo:'minhas'})).length,0);
   assert.equal((await gestao.listar(leitor,{escopo:'mapa'})).length,1);let d=await gestao.votar(o.id,leitor,'confirmar');assert.equal(d.confirmacoes,1);d=await gestao.votar(o.id,leitor,'confirmar');assert.equal(d.confirmacoes,1);d=await gestao.votar(o.id,leitor,'negar');assert.equal(d.confirmacoes,0);assert.equal(d.negacoes,1);assert.equal(d.votos,undefined);assert.equal(d.anexo.base64,undefined);
  });
  await t.test('jurisdição, alteração de status e entrega de notificação',async()=>{
   await f.follow(leitor.id,o.id);const s=criarServicoAdmin({repositorio:ocorrencias,notificar:n.notifyStatusChange});
   await assert.rejects(s.dashboard(autor),{statusCode:403});assert.equal((await s.dashboard({...admin,areasIds:['outra']})).ocorrencias.length,0);
   await assert.rejects(s.alterarStatus({...admin,areasIds:['outra']},o.id,'resolvido'),{statusCode:403});
   await s.alterarStatus(admin,o.id,'em_andamento');await assert.rejects(s.alterarStatus(admin,o.id,'aberta'),{statusCode:409});await assert.rejects(gestao.excluir(o.id,autor),{statusCode:409});
   await s.alterarStatus(admin,o.id,'resolvido');assert.equal((await gestao.listar(autor,{escopo:'mapa'})).length,0);assert.equal((await gestao.listar(autor,{escopo:'minhas'})).length,1);assert.equal((await n.listForUser(leitor.id)).length,3);
   const nota=(await n.listForUser(leitor.id))[0];await n.markRead(leitor.id,nota.id);assert.equal((await n.listForUser(leitor.id)).find(x=>x.id===nota.id).read,true);await assert.rejects(n.markRead(autor.id,nota.id),{status:404});
  });
  await t.test('estatísticas, relatório e exclusão lógica',async()=>{
   const r=await estatisticas.consultar({usuario:autor,periodo:'mes',regiaoId:'darcy'});assert.equal(r.vazio,false);assert.equal(r.porRegiao[0].total,1);
   const rel=await estatisticas.gerarRelatorio({usuario:admin});assert.equal(rel.ocorrencias.total,1);
   await gestao.excluir(o.id,admin);await assert.rejects(gestao.detalhe(o.id,autor),{statusCode:404});assert.equal((await f.listFollowed(leitor.id)).length,0);assert.equal((await gestao.listar(autor,{escopo:'minhas'})).length,0);
   assert.equal((await estatisticas.gerarRelatorio({usuario:admin})).ocorrencias.total,0);
   const novo=await svc.criar({tipo:'Limpeza',descricao:'Lixo',latitude:-15.76,longitude:-47.87},autor.nomeUsuario,autor.id);await assert.rejects(gestao.excluir(novo.id,leitor),{statusCode:403});await gestao.excluir(novo.id,autor);
  });
  await t.test('desativação preserva histórico e impede novos registros',async()=>{
   const tipo=(await cfg.listarTiposAtivos()).find(t=>t.nome==='Limpeza');await cfg.desativarTipo(admin,tipo.id);await assert.rejects(svc.criar({tipo:'Limpeza',descricao:'Teste',latitude:-15.76,longitude:-47.87},autor.nomeUsuario,autor.id),{statusCode:400});
   assert.ok((await ocorrencias.listar()).some(o=>o.tipo==='Limpeza'&&o.excluida));
  });
  await t.test('revogação de sessão persistente e migração de dados antigos',async()=>{
   const jti=randomUUID();assert.equal(await revogada(jti),false);await revogar({jti,exp:Date.now()/1000+600});assert.equal(await revogada(jti),true);
   const id=randomUUID();await ocorrencias.criar({id,tipo:'Iluminação',descricao:'Antiga',latitude:-15.76,longitude:-47.87,criadaEm:new Date().toISOString()});await gestao.migrar();const d=await gestao.detalhe(id,autor);assert.equal(d.status,'aberta');assert.equal(d.areaId,'darcy');
  });
 }finally{if(anterior===undefined)delete process.env.DATA_DIR;else process.env.DATA_DIR=anterior;await fs.rm(pasta,{recursive:true,force:true});}
});
