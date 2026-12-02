const express = require("express");
const request = require("supertest");
const { createMemoryStore } = require("../jsonStore");
const { createNotificationsModule } = require("../createModule");
const { createOccurrenceList } = require("../occurrenceLookup");
const { makeLookup } = require("../testHelpers");

function makeApp() {
  const { getOccurrence, occurrences } = makeLookup();
  const mod = createNotificationsModule({
    store: createMemoryStore(),
    getOccurrence,
    listOccurrences: createOccurrenceList({
      listar: async () =>
        Object.values(occurrences).map((occurrence) => ({
          ...occurrence,
          tipo: occurrence.type,
          descricao: occurrence.description ?? "Descrição",
          latitude: occurrence.lat,
          longitude: occurrence.lng,
          criadaEm: occurrence.createdAt ?? "2026-12-01T00:00:00.000Z",
        })),
    }),
    sendPush: jest.fn(async () => {}),
  });
  const app = express();
  app.use(express.json());
  app.use(mod.router);
  return { app, mod, occurrences };
}

describe("rotas de acompanhamento e notificações", () => {
  let app;
  let mod;
  let occurrences;
  beforeEach(() => {
    ({ app, mod, occurrences } = makeApp());
  });

  test("sem usuário autenticado retorna 401", async () => {
    await request(app).get("/me/follows").expect(401);
  });

  test("seguir, consultar e deixar de seguir", async () => {
    await request(app).post("/occurrences/1/follow").set("x-user-id", "u1").expect(200, { following: true });
    await request(app).get("/occurrences/1/follow").set("x-user-id", "u1").expect(200, { following: true });

    const list = await request(app).get("/me/follows").set("x-user-id", "u1").expect(200);
    expect(list.body.occurrences).toHaveLength(1);

    await request(app).delete("/occurrences/1/follow").set("x-user-id", "u1").expect(200, { following: false });
  });

  test("seguir ocorrência inexistente retorna 404 com mensagem", async () => {
    const res = await request(app).post("/occurrences/999/follow").set("x-user-id", "u1").expect(404);
    expect(res.body.error).toBeDefined();
  });

  test("lista ocorrências que podem ser acompanhadas", async () => {
    const res = await request(app)
      .get("/occurrences")
      .set("x-user-id", "u1")
      .expect(200);

    expect(res.body.occurrences).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: "1", type: "infraestrutura" }),
      ])
    );
    expect(res.body.occurrences.map((item) => item.id)).not.toContain("3");
  });

  test("preferências: 400 sem tipo, 200 válidas, GET devolve o que foi salvo", async () => {
    await request(app)
      .put("/me/notification-preferences")
      .set("x-user-id", "u1")
      .send({ types: [], center: { lat: 0, lng: 0 }, radiusKm: 3 })
      .expect(400);

    const body = { types: ["acidente"], center: { lat: -15.76, lng: -47.87 }, radiusKm: 3 };
    await request(app).put("/me/notification-preferences").set("x-user-id", "u1").send(body).expect(200);

    const res = await request(app).get("/me/notification-preferences").set("x-user-id", "u1").expect(200);
    expect(res.body.preferences).toMatchObject(body);
  });

  test("token de push inválido retorna 400 e válido retorna 200", async () => {
    await request(app).post("/me/push-token").set("x-user-id", "u1").send({ token: "abc" }).expect(400);
    await request(app)
      .post("/me/push-token")
      .set("x-user-id", "u1")
      .send({ token: "ExponentPushToken[xyz]" })
      .expect(200, { registered: true });
  });

  test("lista de notificações começa vazia", async () => {
    const res = await request(app).get("/me/notifications").set("x-user-id", "u1").expect(200);
    expect(res.body.notifications).toEqual([]);
  });

  test("marca como lida apenas a notificação do usuário autenticado", async () => {
    await mod.followService.follow("u1", "1");
    const [notificacao] = await mod.notificationService.notifyStatusChange(
      occurrences["1"]
    );

    const res = await request(app)
      .patch(`/me/notifications/${notificacao.id}/read`)
      .set("x-user-id", "u1")
      .expect(200);
    expect(res.body.notification.read).toBe(true);

    await request(app)
      .patch(`/me/notifications/${notificacao.id}/read`)
      .set("x-user-id", "u2")
      .expect(404);
  });
});
