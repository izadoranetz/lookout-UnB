const { arquivoDados } = require("../../lib/dados");
const { createJsonStore } = require("./jsonStore");
const { createNotificationsModule } = require("./createModule");
const { getOccurrence } = require("./occurrenceLookup");
const { sendExpoPush } = require("./pushSender");

const notifications = createNotificationsModule({
  store: createJsonStore(() => arquivoDados("notifications.json")),
  getOccurrence,
  obterTipos: async()=> (await require("../admin/configuracoesBase").criarRepositorioConfiguracoesPadrao().ler()).tipos,
  sendPush: sendExpoPush,
});

// router: app.use(notifications.router) no server.js
// notifyStatusChange(occurrence) e notifyNewOccurrence(occurrence): chamados pelos outros módulos
module.exports = notifications;
