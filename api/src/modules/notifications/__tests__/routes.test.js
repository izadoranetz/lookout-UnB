const express = require("express");
const request = require("supertest");
const { createMemoryStore } = require("../jsonStore");
const { createNotificationsModule } = require("../createModule");
const { makeLookup } = require("../testHelpers");

function makeApp() {
  const { getOccurrence } = makeLookup();
  const mod = createNotificationsModule({
    store: createMemoryStore(),
    getOccurrence,
    sendPush: jest.fn(async () => {}),
  });
  const app = express();
  app.use(express.json());
  app.use((req,_res,next)=>{ if(req.get("Authorization")==="Bearer u1-teste")req.user={id:"u1"}; next(); });
  app.use(mod.router);
  return app;
}

describe("rotas de acompanhamento e notificações", () => {
  let app;
  beforeEach(() => {
    app = makeApp();
  });

  test("sem usuário autenticado retorna 401", async () => {
    await request(app).get("/me/follows").expect(401);
    await request(app).get("/me/follows").set("x-user-id","u1").expect(401);
  });

  test("seguir, consultar e deixar de seguir", async () => {
    await request(app).post("/occurrences/1/follow").set("Authorization", "Bearer u1-teste").expect(200, { following: true });
    await request(app).get("/occurrences/1/follow").set("Authorization", "Bearer u1-teste").expect(200, { following: true });

    const list = await request(app).get("/me/follows").set("Authorization", "Bearer u1-teste").expect(200);
    expect(list.body.occurrences).toHaveLength(1);

    await request(app).delete("/occurrences/1/follow").set("Authorization", "Bearer u1-teste").expect(200, { following: false });
  });

  test("seguir ocorrência inexistente retorna 404 com mensagem", async () => {
    const res = await request(app).post("/occurrences/999/follow").set("Authorization", "Bearer u1-teste").expect(404);
    expect(res.body.error).toBeDefined();
  });

  test("preferências: 400 sem tipo, 200 válidas, GET devolve o que foi salvo", async () => {
    await request(app)
      .put("/me/notification-preferences")
      .set("Authorization", "Bearer u1-teste")
      .send({ types: [], center: { lat: 0, lng: 0 }, radiusKm: 3 })
      .expect(400);

    const body = { types: ["acidente"], center: { lat: -15.76, lng: -47.87 }, radiusKm: 3 };
    await request(app).put("/me/notification-preferences").set("Authorization", "Bearer u1-teste").send(body).expect(200);

    const res = await request(app).get("/me/notification-preferences").set("Authorization", "Bearer u1-teste").expect(200);
    expect(res.body.preferences).toMatchObject(body);
  });

  test("token de push inválido retorna 400 e válido retorna 200", async () => {
    await request(app).post("/me/push-token").set("Authorization", "Bearer u1-teste").send({ token: "abc" }).expect(400);
    await request(app)
      .post("/me/push-token")
      .set("Authorization", "Bearer u1-teste")
      .send({ token: "ExponentPushToken[xyz]" })
      .expect(200, { registered: true });
  });

  test("lista de notificações começa vazia", async () => {
    const res = await request(app).get("/me/notifications").set("Authorization", "Bearer u1-teste").expect(200);
    expect(res.body.notifications).toEqual([]);
  });
});
