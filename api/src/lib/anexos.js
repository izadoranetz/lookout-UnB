const { erroHttp, arquivoDados } = require('./dados');
const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const LIMITE = 10 * 1024 * 1024;
function validarAnexo(anexo) {
  if (anexo === null || anexo === undefined) return undefined;
  if (!anexo || typeof anexo !== 'object' || typeof anexo.base64 !== 'string' || !anexo.base64 || anexo.base64.length > Math.ceil(LIMITE / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(anexo.base64)) throw erroHttp(400, 'Anexo inválido ou superior a 10 MB');
  const b = Buffer.from(anexo.base64, 'base64');
  if (!b.length || b.length > LIMITE || b.toString('base64').replace(/=+$/, '') !== anexo.base64.replace(/=+$/, '')) throw erroHttp(400, 'Anexo inválido ou superior a 10 MB');
  let mime;
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) mime = 'image/jpeg';
  else if (b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) mime = 'image/png';
  else if (b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP') mime = 'image/webp';
  else if (b.toString('ascii',4,8) === 'ftyp') {
    const marca = b.toString('ascii',8,12);
    if (['heic','heix','mif1','hevc','heif'].includes(marca)) mime = 'image/heic';
    else if (marca === 'qt  ') mime = 'video/quicktime';
    else if (['isom','iso2','iso5','iso6','mp41','mp42','avc1','M4V ','3gp4','3gp5','MSNV'].includes(marca)) mime = 'video/mp4';
  }
  if (!mime) throw erroHttp(400, 'Formato não suportado. Use JPEG, PNG, WebP, HEIC, MP4 ou MOV.');
  return { mime, base64: b.toString('base64'), tamanho: b.length };
}
function caminhoAnexo(nome) {
  if (typeof nome !== 'string' || !/^[0-9a-f-]{36}\.bin$/i.test(nome)) throw erroHttp(404,'Anexo não disponível');
  return path.join(arquivoDados('anexos'),nome);
}
async function persistirAnexo(anexo) {
  if (!anexo) return undefined;
  const arquivo = `${randomUUID()}.bin`;
  const caminho = caminhoAnexo(arquivo);
  await fs.mkdir(path.dirname(caminho),{recursive:true});
  await fs.writeFile(caminho,Buffer.from(anexo.base64,'base64'),{flag:'wx',mode:0o600});
  return { arquivo,mime:anexo.mime,tamanho:anexo.tamanho };
}
async function lerAnexoPersistido(anexo) {
  if (anexo.base64) return validarAnexo(anexo);
  try {
    const buffer=await fs.readFile(caminhoAnexo(anexo.arquivo));
    return validarAnexo({base64:buffer.toString('base64')});
  } catch (erro) { if(erro.code==='ENOENT')throw erroHttp(404,'Anexo não disponível');throw erro; }
}
async function descartarAnexo(anexo) { if(anexo?.arquivo)await fs.rm(caminhoAnexo(anexo.arquivo),{force:true}); }
module.exports = { validarAnexo,persistirAnexo,lerAnexoPersistido,descartarAnexo,LIMITE };
