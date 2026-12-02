const { arquivoDados, lerLista, modificarLista } = require('../lib/dados');
const arquivo = () => arquivoDados('eventos.json');
async function listar() { return lerLista(arquivo()); }
async function criar(evento) { return modificarLista(arquivo(), lista => { lista.push(evento); return evento; }); }
module.exports = { criar, listar };
