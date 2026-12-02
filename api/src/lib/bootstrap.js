const fs = require('node:fs');
const path = require('node:path');
// Os JSON versionados são apenas a base de inicialização; não se escreve neles em execução normal.
function prepararDados() {
  const origem = path.join(__dirname,'../data');
  const destino = path.resolve(process.env.DATA_DIR || path.join(__dirname,'../../data'));
  process.env.DATA_DIR = destino;
  fs.mkdirSync(destino,{recursive:true});
  for(const nome of ['areas.json','tipos.json','usuarios.json','ocorrencias.json','eventos.json','configuracoes.json','notifications.json']) {
    const a=path.join(origem,nome), b=path.join(destino,nome);
    if(a!==b&&fs.existsSync(a)&&!fs.existsSync(b))fs.copyFileSync(a,b,fs.constants.COPYFILE_EXCL);
  }
  return destino;
}
module.exports={prepararDados};
