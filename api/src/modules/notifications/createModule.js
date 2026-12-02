const { createFollowService } = require("./followService");
const { createPreferencesService } = require("./preferencesService");
const { createTokenService } = require("./tokenService");
const { createNotificationService } = require("./notificationService");
const { createNotificationsRouter } = require("./routes");

/** Monta o módulo inteiro a partir das dependências (facilita os testes). */
function createNotificationsModule({
  store,
  getOccurrence,
  listOccurrences = async () => [],
  sendPush,
}) {
  const followService = createFollowService({ store, getOccurrence });
  const preferencesService = createPreferencesService({ store });
  const tokenService = createTokenService({ store });
  const notificationService = createNotificationService({ store, sendPush });
  const router = createNotificationsRouter({
    followService,
    preferencesService,
    tokenService,
    notificationService,
    listOccurrences,
  });

  return {
    router,
    followService,
    preferencesService,
    tokenService,
    notificationService,
    notifyStatusChange: notificationService.notifyStatusChange,
    notifyNewOccurrence: notificationService.notifyNewOccurrence,
  };
}

module.exports = { createNotificationsModule };
