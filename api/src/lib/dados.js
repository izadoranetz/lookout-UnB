const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const filas = new Map();
function diretorioDados() { return path.resolve(process.env.DATA_DIR || path.join(__dirname, '../data')); }
function arquivoDados(nome) { return path.join(diretorioDados(), nome); }
async function lerLista(arquivo) {
  try {
    const dados = JSON.parse(await fs.readFile(arquivo, 'utf8'));
    if (!Array.isArray(dados)) throw new Error('Base de dados inválida');
    return dados;
  } catch (erro) { if (erro.code === 'ENOENT') return []; throw erro; }
}
async function gravarJson(arquivo, dados) {
  await fs.mkdir(path.dirname(arquivo), { recursive: true });
  const temp = `${arquivo}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temp, JSON.stringify(dados, null, 2) + '\n', { mode: 0o600 });
    await fs.rename(temp, arquivo);
  } finally { await fs.rm(temp, { force: true }); }
}
async function modificarLista(arquivo, alterar) {
  const anterior = filas.get(arquivo) || Promise.resolve();
  const tarefa = anterior.then(async () => {
    const lista = await lerLista(arquivo);
    const resultado = await alterar(lista);
    await gravarJson(arquivo, lista);
    return resultado;
  });
  const fila = tarefa.catch(() => {});
  filas.set(arquivo, fila);
  try { return await tarefa; } finally { if (filas.get(arquivo) === fila) filas.delete(arquivo); }
}
function erroHttp(statusCode, message) { return Object.assign(new Error(message), { statusCode }); }
module.exports = { diretorioDados, arquivoDados, lerLista, gravarJson, modificarLista, erroHttp };
