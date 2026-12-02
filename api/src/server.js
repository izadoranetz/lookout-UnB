require('dotenv').config({ quiet: true });
if (require.main === module) require('./lib/bootstrap').prepararDados();
const app = require('./app');
const { obterSegredo } = require('./lib/sessoes');
const { migrar } = require('./services/ocorrenciasGestao');
const port = Number(process.env.PORT) || 3000;
if (require.main === module) {
  (async()=>{
    obterSegredo();
    await migrar();
    app.listen(port,'0.0.0.0',()=>console.log(`API rodando na porta ${port}`));
  })().catch(e=>{ console.error('Falha ao iniciar API:',e); process.exitCode=1; });
}
module.exports = app;
