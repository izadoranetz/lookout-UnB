const { randomBytes } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { arquivoDados, lerLista, modificarLista } = require('./dados');
function obterSegredo() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const arquivo = arquivoDados('.jwt-secret');
  fs.mkdirSync(path.dirname(arquivo), { recursive: true });
  try { fs.writeFileSync(arquivo, randomBytes(48).toString('hex'), { flag: 'wx', mode: 0o600 }); }
  catch (erro) { if (erro.code !== 'EEXIST') throw erro; }
  const segredo = fs.readFileSync(arquivo, 'utf8').trim();
  if (segredo.length < 32) throw new Error('Segredo JWT inválido');
  return segredo;
}
const arquivo = () => arquivoDados('sessoes-revogadas.json');
async function revogada(jti) { return !!jti && (await lerLista(arquivo())).some(s => s.jti === jti && s.exp > Date.now()/1000); }
async function revogar({ jti, exp }) {
  if (!jti || !Number.isFinite(exp)) return;
  await modificarLista(arquivo(), lista => {
    const vigentes = lista.filter(s => s.exp > Date.now()/1000 && s.jti !== jti);
    lista.splice(0, lista.length, ...vigentes, { jti, exp });
  });
}
module.exports = { obterSegredo, revogada, revogar };
