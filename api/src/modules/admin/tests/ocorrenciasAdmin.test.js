const assert = require('node:assert/strict');
const { criarServicoAdmin } = require('../ocorrenciasAdmin');

function ambiente({falhaGravacao = false, falhaNotificacao = false} = {}) {
  const registros = [
    {id:'1', tipo:'infraestrutura', status:'aberta', areaId:'a'},
    {id:'2', tipo:'incendio', status:'em_andamento', areaId:'a'},
    {id:'3', tipo:'incendio', status:'resolvido', areaId:'a'},
    {id:'4', tipo:'incendio', status:'aberta', areaId:'b'},
    {id:'5', tipo:'incendio', status:'aberta', areaId:'a', excluida:true},
  ];
  const notificacoes = [], falhas = [];
  const repositorio = {
    listar: async () => structuredClone(registros),
    atualizar: async (id, transformar) => {
      const i = registros.findIndex(o => o.id === id);
      const resultado = transformar(i < 0 ? null : structuredClone(registros[i]));
      if (resultado.alterada) {
        if (falhaGravacao) throw new Error('Falha de gravação');
        registros[i] = structuredClone(resultado.ocorrencia);
      }
      return resultado;
    },
  };
  const servico = criarServicoAdmin({repositorio, notificar: async o => {
    if (falhaNotificacao) throw new Error('Falha de notificação');
    notificacoes.push(o);
  }, registrarFalhaNotificacao: e => falhas.push(e), agora: () => new Date('2026-11-29T20:00:00Z')});
  return {servico, registros, notificacoes, falhas, admin:{id:'admin', perfil:'administrador', areasIds:['a']}};
}

test('TD08: usuário sem sessão e usuário comum não acessam painel', async () => {
  const {servico} = ambiente();
  await assert.rejects(servico.dashboard(null), {statusCode:401});
  await assert.rejects(servico.dashboard({id:'u', perfil:'usuario'}), {statusCode:403});
});
test('TD08: contagem e lista da jurisdição; excluídas são ignoradas', async () => {
  const {servico, admin} = ambiente();
  const r = await servico.dashboard(admin);
  assert.deepEqual(r.contagem, {aberta:1, em_andamento:1, resolvido:1});
  assert.deepEqual(r.ocorrencias.map(o=>o.id), ['1','2','3']);
});
test('TD08: filtro só altera lista, não contagens', async () => {
  const {servico, admin} = ambiente();
  const r = await servico.dashboard(admin, 'resolvido');
  assert.deepEqual(r.ocorrencias.map(o=>o.id), ['3']);
  assert.equal(r.contagem.aberta, 1);
  await assert.rejects(servico.dashboard(admin,'invalido'), {statusCode:400});
});
for (const [id, destino] of [['1','em_andamento'],['1','resolvido'],['2','resolvido']]) {
  test(`TD09: transição válida ${id} -> ${destino}`, async () => {
    const {servico, admin, registros, notificacoes} = ambiente();
    const r = await servico.alterarStatus(admin,id,destino);
    assert.equal(r.alterada,true);
    assert.equal(registros.find(o=>o.id===id).status,destino);
    assert.equal(r.ocorrencia.statusAtualizadoEm,'2026-11-29T20:00:00.000Z');
    assert.deepEqual(notificacoes,[{id, type:registros.find(o=>o.id===id).tipo,status:destino}]);
  });
}
for (const [id, destino] of [['2','aberta'],['3','aberta'],['3','em_andamento']]) {
  test(`TD09: transição inválida ${id} -> ${destino}`, async () => {
    const {servico, admin, registros, notificacoes} = ambiente();
    const original = structuredClone(registros);
    await assert.rejects(servico.alterarStatus(admin,id,destino), {statusCode:409});
    assert.deepEqual(registros,original); assert.equal(notificacoes.length,0);
  });
}
test('TD09: mesmo status não grava nem notifica (decisão complementar)', async () => {
  const {servico, admin, registros, notificacoes} = ambiente();
  const original = structuredClone(registros);
  assert.equal((await servico.alterarStatus(admin,'1','aberta')).alterada,false);
  assert.deepEqual(registros,original); assert.equal(notificacoes.length,0);
});
test('TD09: nega usuário comum, fora da jurisdição, inexistente e excluída', async () => {
  const {servico, admin} = ambiente();
  await assert.rejects(servico.alterarStatus(null,'1','resolvido'),{statusCode:401});
  await assert.rejects(servico.alterarStatus({id:'u',perfil:'usuario'},'1','resolvido'),{statusCode:403});
  await assert.rejects(servico.alterarStatus(admin,'4','resolvido'),{statusCode:403});
  for(const id of ['5','99']) await assert.rejects(servico.alterarStatus(admin,id,'resolvido'),{statusCode:404});
  await assert.rejects(servico.alterarStatus(admin,'1','desconhecido'),{statusCode:400});
});
test('TD09: falha de gravação não muda status nem dispara notificação', async () => {
  const {servico, admin, registros, notificacoes} = ambiente({falhaGravacao:true});
  await assert.rejects(servico.alterarStatus(admin,'1','resolvido'),/Falha de gravação/);
  assert.equal(registros[0].status,'aberta'); assert.equal(notificacoes.length,0);
});
test('UC10: falha de notificação não desfaz status gravado', async () => {
  const {servico, admin, registros, falhas} = ambiente({falhaNotificacao:true});
  const r = await servico.alterarStatus(admin,'1','resolvido');
  assert.equal(r.alterada,true); assert.equal(registros[0].status,'resolvido'); assert.equal(falhas.length,1);
});
