const crypto = require("crypto");
const { isWithinRadius } = require("./geo");

const STATUS_LABEL = {
  aberta: "aberta",
  em_andamento: "em andamento",
  "em andamento": "em andamento",
  resolvido: "resolvida",
  resolvida: "resolvida",
};

function coordsOf(occurrence) {
  const lat = occurrence.lat ?? occurrence.latitude;
  const lng = occurrence.lng ?? occurrence.longitude;
  return typeof lat === "number" && typeof lng === "number" ? { lat, lng } : null;
}

/**
 * Disparo de notificações (US10, US11, UC10, TD11).
 * Toda notificação é gravada (aparece na tela "Notificações" do app) e,
 * se o usuário tem token, também é enviada por push.
 */
function createNotificationService({ store, sendPush }) {
  async function deliver(entries) {
    if (entries.length === 0) return [];
    const data = store.read();
    const createdAt = new Date().toISOString();
    const notifications = entries.map((e) => ({
      id: crypto.randomUUID(),
      userId: e.userId,
      occurrenceId: e.occurrenceId,
      kind: e.kind,
      title: e.title,
      body: e.body,
      createdAt,
      read: false,
    }));
    data.notifications.push(...notifications);
    store.write(data);

    const messages = [];
    for (const n of notifications) {
      for (const t of data.deviceTokens.filter((d) => d.userId === n.userId)) {
        messages.push({
          to: t.token,
          title: n.title,
          body: n.body,
          sound: "default",
          data: { occurrenceId: n.occurrenceId },
        });
      }
    }
    if (messages.length > 0) {
      try {
        await sendPush(messages);
      } catch (error) {
        // UC10: falha no envio não pode quebrar o fluxo de quem alterou a ocorrência.
        console.error("Falha ao enviar notificação push:", error.message);
      }
    }
    return notifications;
  }

  /** Chamar depois de gravar a mudança de status de uma ocorrência (UC08, passo 7). */
  async function notifyStatusChange(occurrence) {
    const occurrenceId = String(occurrence.id);
    const status = STATUS_LABEL[occurrence.status] ?? occurrence.status;
    const followers = store
      .read()
      .follows.filter((f) => f.occurrenceId === occurrenceId)
      .map((f) => f.userId);
    return deliver(
      [...new Set(followers)].map((userId) => ({
        userId,
        occurrenceId,
        kind: "status",
        title: "Ocorrência atualizada",
        body: `${occurrence.type}: agora está ${status}`,
      })),
    );
  }

  /** Chamar depois de gravar uma nova ocorrência (UC03, passo 9). */
  async function notifyNewOccurrence(occurrence) {
    const occurrenceId = String(occurrence.id);
    const point = coordsOf(occurrence);
    if (!point) return [];
    const interested = store
      .read()
      .preferences.filter(
        (p) =>
          p.userId !== String(occurrence.userId) && // o autor não precisa ser avisado
          p.types.includes(occurrence.type) &&
          isWithinRadius(p.center, point, p.radiusKm),
      );
    return deliver(
      interested.map((p) => ({
        userId: p.userId,
        occurrenceId,
        kind: "new",
        title: "Nova ocorrência na sua região",
        body: `${occurrence.type}: nova ocorrência dentro da sua área de interesse`,
      })),
    );
  }

  async function listForUser(userId) {
    return store
      .read()
      .notifications.filter((n) => n.userId === String(userId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async function markAsRead(userId, notificationId) {
    const data = store.read();
    const notification = data.notifications.find(
      item =>
        item.id === String(notificationId) &&
        item.userId === String(userId)
    );
    if (!notification) return null;

    notification.read = true;
    store.write(data);
    return notification;
  }

  return {
    notifyStatusChange,
    notifyNewOccurrence,
    listForUser,
    markAsRead,
  };
}

module.exports = { createNotificationService };
