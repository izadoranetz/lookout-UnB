const { arquivoDados, lerLista, modificarLista, erroHttp } = require('../lib/dados');
const arquivo = () => arquivoDados('usuarios.json');
async function listar() { return lerLista(arquivo()); }
async function criar(usuario) {
  return modificarLista(arquivo(), usuarios => {
    if (usuarios.some(u => u.email.toLowerCase() === usuario.email.toLowerCase())) throw erroHttp(409, 'Este e-mail já está em uso');
    if (usuarios.some(u => u.nomeUsuario === usuario.nomeUsuario)) throw erroHttp(409, 'Este nome de usuário já está em uso');
    usuarios.push(usuario);
    return usuario;
  });
}
async function atualizar(id, alterar) {
  return modificarLista(arquivo(), usuarios => {
    const usuario = usuarios.find(u => u.id === id);
    if (!usuario) throw erroHttp(404, 'Usuário não encontrado');
    return alterar(usuario, usuarios);
  });
}
async function obterPorNomeUsuario(nomeUsuario) { return (await listar()).find(u => u.nomeUsuario === nomeUsuario) || null; }
async function obterPorEmail(email) { return (await listar()).find(u => u.email.toLowerCase() === email.toLowerCase()) || null; }
module.exports = { listar, criar, atualizar, obterPorNomeUsuario, obterPorEmail };
