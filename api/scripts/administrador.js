// Provisionamento local: não existe endpoint público para promover contas.
require('dotenv').config({ quiet: true });
require('../src/lib/bootstrap').prepararDados();
const { createInterface } = require('node:readline/promises');
const usuarios = require('../src/repositories/usuarios.repository');
const servico = require('../src/services/usuarios.service');
const { criarRepositorioConfiguracoesPadrao } = require('../src/modules/admin/configuracoesBase');
const { randomBytes, scryptSync } = require('node:crypto');
async function main() {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const email = (await rl.question('E-mail do administrador: ')).trim().toLowerCase();
    let usuario = await usuarios.obterPorEmail(email);
    if (!usuario || !usuario.senhaHash) {
      const nomeUsuario = usuario?.nomeUsuario || (await rl.question('Nome de usuário: ')).trim();
      const senha = await rl.question('Senha (mínimo 8 caracteres, letra e número; entrada visível): ');
      if (senha.length < 8 || senha.length > 512 || !/\p{L}/u.test(senha) || !/\d/.test(senha)) throw new Error('Senha inválida');
      if (!usuario) usuario = await servico.criar({ email, nomeUsuario, senha });
      else {
        const salt = randomBytes(16).toString('hex');
        await usuarios.atualizar(usuario.id, u => { u.senhaHash = `${salt}:${scryptSync(senha, salt, 64).toString('hex')}`; });
      }
    }
    const areas = (await criarRepositorioConfiguracoesPadrao().ler()).areas;
    console.log('Áreas disponíveis:', areas.map(a => a.id).join(', '));
    const selecao = (await rl.question('IDs separados por vírgula; Enter = todas as áreas: ')).trim();
    const ids = selecao ? selecao.split(',').map(s => s.trim()) : areas.map(a => a.id);
    if (ids.some(id => !areas.some(a => a.id === id))) throw new Error('Área inválida');
    await usuarios.atualizar(usuario.id, u => { u.perfil = 'administrador'; u.areasIds = [...new Set(ids)]; u.todasAreas = !selecao; });
    console.log('Administrador configurado. Use o e-mail e a senha cadastrados no aplicativo.');
  } finally { rl.close(); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
