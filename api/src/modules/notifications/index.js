const path = require("path");
const { createJsonStore } = require("./jsonStore");
const { createNotificationsModule } = require("./createModule");
const { getOccurrence, listOccurrences } = require("./occurrenceLookup");
const { sendExpoPush } = require("./pushSender");

const notifications = createNotificationsModule({
  store: createJsonStore(path.join(__dirname, "../../../data/notifications.json")),
  getOccurrence,
  listOccurrences,
  sendPush: sendExpoPush,
});

// router: app.use(notifications.router) no server.js
// notifyStatusChange(occurrence) e notifyNewOccurrence(occurrence): chamados pelos outros módulos
module.exports = notifications;
