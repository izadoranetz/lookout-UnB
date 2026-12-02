const request=require('supertest');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {criarApp}=require('../src/app');
const usuarios=require('../src/repositories/usuarios.repository');
const PNG='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWZ0AAAAASUVORK5CYII=';
describe('Fluxo completo da API com JWT, persistência e módulos reais',()=>{
 let pasta,oldDir,oldSecret,app;
 beforeEach(async()=>{
  oldDir=process.env.DATA_DIR;oldSecret=process.env.JWT_SECRET;pasta=await fs.mkdtemp(path.join(os.tmpdir(),'lookout-http-'));process.env.DATA_DIR=pasta;process.env.JWT_SECRET='segredo-de-teste-exclusivo-fluxo-completo';
  await fs.writeFile(path.join(pasta,'tipos.json'),JSON.stringify(['Iluminação','Limpeza']));await fs.writeFile(path.join(pasta,'areas.json'),JSON.stringify([{id:'darcy',nome:'Darcy Ribeiro',centro:{latitude:-15.76,longitude:-47.87},raioM:2500}]));app=criarApp();
 });
 afterEach(async()=>{if(oldDir===undefined)delete process.env.DATA_DIR;else process.env.DATA_DIR=oldDir;if(oldSecret===undefined)delete process.env.JWT_SECRET;else process.env.JWT_SECRET=oldSecret;await fs.rm(pasta,{recursive:true,force:true});});
 async function conta(nome,admin=false){const email=`${nome}@example.com`,senha='Senha1234';const r=await request(app).post('/usuarios').send({nomeUsuario:nome,email,senha,perfil:'administrador'}).expect(201);expect(r.body.perfil).toBe('usuario');if(admin)await usuarios.atualizar(r.body.id,u=>{u.perfil='administrador';u.areasIds=['darcy'];});const l=await request(app).post('/auth/login').send({email,senha}).expect(200);return {id:r.body.id,header:`Bearer ${l.body.token}`};}
 test('cadastro, login, anexo, voto, acompanhamento, administração, relatório e logout',async()=>{
  const autor=await conta('autor'),leitor=await conta('leitor'),admin=await conta('admin',true);
  await request(app).get('/ocorrencias').set('x-user-id',autor.id).expect(401);
  await request(app).get('/admin/dashboard').set('Authorization',autor.header).expect(403);
  await request(app).put('/me/notification-preferences').set('Authorization',leitor.header).send({types:['Iluminação'],center:{lat:-15.76,lng:-47.87},radiusKm:3}).expect(200);
  const dados={tipo:'Iluminação',descricao:'Lâmpada apagada',latitude:-15.76,longitude:-47.87};
  await request(app).post('/ocorrencias').set('Authorization',autor.header).send({...dados,latitude:0}).expect(400);
  const o=(await request(app).post('/ocorrencias').set('Authorization',autor.header).send({...dados,userId:leitor.id,anexo:{base64:PNG}}).expect(201)).body;
  expect(o.meu).toBe(true);expect(o.anexo.base64).toBeUndefined();expect(o.userId).toBeUndefined();
  await request(app).get(`/ocorrencias/${o.id}/anexo`).set('Authorization',leitor.header).expect(200).expect(r=>expect(r.body.base64).toBe(PNG));
  await request(app).get('/ocorrencias?escopo=minhas').set('Authorization',leitor.header).expect(200,[]);
  await request(app).post(`/occurrences/${o.id}/follow`).set('Authorization',leitor.header).expect(200,{following:true});
  await request(app).put(`/ocorrencias/${o.id}/voto`).set('Authorization',leitor.header).send({valor:'confirmar'}).expect(200).expect(r=>expect(r.body.confirmacoes).toBe(1));
  await request(app).put(`/ocorrencias/${o.id}/voto`).set('Authorization',leitor.header).send({valor:'negar'}).expect(200).expect(r=>expect(r.body.confirmacoes).toBe(0));
  await request(app).patch(`/admin/ocorrencias/${o.id}/status`).set('Authorization',admin.header).send({status:'em_andamento'}).expect(200);
  await request(app).delete(`/ocorrencias/${o.id}`).set('Authorization',autor.header).expect(409);
  await request(app).patch(`/admin/ocorrencias/${o.id}/status`).set('Authorization',admin.header).send({status:'resolvido'}).expect(200);
  await request(app).get('/ocorrencias?escopo=mapa').set('Authorization',leitor.header).expect(200,[]);
  const notas=(await request(app).get('/me/notifications').set('Authorization',leitor.header).expect(200)).body.notifications;expect(notas.length).toBe(3);
  await request(app).patch(`/me/notifications/${notas[0].id}/read`).set('Authorization',leitor.header).expect(200).expect(r=>expect(r.body.read).toBe(true));
  await request(app).get('/estatisticas?periodo=mes').set('Authorization',autor.header).expect(200).expect(r=>expect(r.body.vazio).toBe(false));
  await request(app).get('/admin/relatorio').set('Authorization',admin.header).expect(200).expect(r=>expect(r.body.ocorrencias.total).toBe(1));
  await request(app).delete(`/ocorrencias/${o.id}`).set('Authorization',admin.header).expect(204);
  await request(app).get(`/ocorrencias/${o.id}`).set('Authorization',autor.header).expect(404);
  await request(app).get('/me/follows').set('Authorization',leitor.header).expect(200,{occurrences:[]});
  await request(app).post('/auth/logout').set('Authorization',autor.header).expect(204);
  await request(app).get('/auth/me').set('Authorization',autor.header).expect(401);
 },20000);
});
