const { createMemoryStore } = require("../jsonStore");
const { createFollowService } = require("../followService");
const { createPreferencesService } = require("../preferencesService");
const { createTokenService } = require("../tokenService");
const { createNotificationService } = require("../notificationService");
const { makeLookup } = require("../testHelpers");

const TOKEN_U1 = "ExponentPushToken[aaa]";
const region = { center: { lat: -15.7633, lng: -47.87 }, radiusKm: 5 };

describe("notificationService (US10, US11, TD11)", () => {
  let follows;
  let prefs;
  let tokens;
  let service;
  let sendPush;
  let occurrences;

  beforeEach(() => {
    const store = createMemoryStore();
    const lookup = makeLookup();
    occurrences = lookup.occurrences;
    sendPush = jest.fn(async () => {});
    follows = createFollowService({ store, getOccurrence: lookup.getOccurrence });
    prefs = createPreferencesService({ store });
    tokens = createTokenService({ store });
    service = createNotificationService({ store, sendPush });
  });

  describe("mudança de status", () => {
    test("notifica quem acompanha e envia push com o id da ocorrência", async () => {
      await tokens.register("u1", TOKEN_U1);
      await follows.follow("u1", "1");
      occurrences["1"].status = "em_andamento";

      const created = await service.notifyStatusChange(occurrences["1"]);

      expect(created).toHaveLength(1);
      expect(created[0]).toMatchObject({ userId: "u1", occurrenceId: "1", kind: "status" });
      expect(created[0].body).toContain("em andamento");
      expect(sendPush).toHaveBeenCalledTimes(1);
      const [messages] = sendPush.mock.calls[0];
      expect(messages[0]).toMatchObject({ to: TOKEN_U1, data: { occurrenceId: "1" } });
    });

    test("não notifica quem não acompanha a ocorrência", async () => {
      await follows.follow("u1", "2");
      const created = await service.notifyStatusChange(occurrences["1"]);
      expect(created).toHaveLength(0);
      expect(sendPush).not.toHaveBeenCalled();
    });

    test("sem token grava a notificação no app, mas não envia push", async () => {
      await follows.follow("u1", "1");
      const created = await service.notifyStatusChange(occurrences["1"]);
      expect(created).toHaveLength(1);
      expect(sendPush).not.toHaveBeenCalled();
      expect(await service.listForUser("u1")).toHaveLength(1);
    });

    test("falha no envio do push não quebra e mantém a notificação gravada", async () => {
      const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      sendPush.mockRejectedValue(new Error("fora do ar"));
      await tokens.register("u1", TOKEN_U1);
      await follows.follow("u1", "1");

      await expect(service.notifyStatusChange(occurrences["1"])).resolves.toHaveLength(1);
      expect(await service.listForUser("u1")).toHaveLength(1);
      errorSpy.mockRestore();
    });
  });

  describe("nova ocorrência", () => {
    test("notifica quando tipo e região coincidem", async () => {
      await tokens.register("u1", TOKEN_U1);
      await prefs.save("u1", { types: ["infraestrutura"], ...region });

      const created = await service.notifyNewOccurrence(occurrences["1"]);

      expect(created).toHaveLength(1);
      expect(created[0]).toMatchObject({ userId: "u1", kind: "new", occurrenceId: "1" });
      expect(sendPush).toHaveBeenCalledTimes(1);
    });

    test("não notifica quando o tipo não coincide", async () => {
      await prefs.save("u1", { types: ["acidente"], ...region });
      expect(await service.notifyNewOccurrence(occurrences["1"])).toHaveLength(0);
    });

    test("não notifica quando a ocorrência está fora da região", async () => {
      await prefs.save("u1", { types: ["infraestrutura"], ...region });
      expect(await service.notifyNewOccurrence(occurrences["4"])).toHaveLength(0);
    });

    test("não notifica o autor da ocorrência", async () => {
      await prefs.save("autor", { types: ["infraestrutura"], ...region });
      expect(await service.notifyNewOccurrence(occurrences["1"])).toHaveLength(0);
    });

    test("ocorrência sem coordenadas não notifica ninguém", async () => {
      await prefs.save("u1", { types: ["infraestrutura"], ...region });
      const semLocal = { id: "9", type: "infraestrutura", status: "aberta", userId: "autor" };
      expect(await service.notifyNewOccurrence(semLocal)).toHaveLength(0);
    });
  });

  test("listForUser devolve só as do usuário, da mais recente para a mais antiga", async () => {
    await follows.follow("u1", "1");
    await follows.follow("u2", "1");
    await service.notifyStatusChange(occurrences["1"]);
    await new Promise((resolve) => setTimeout(resolve, 5));
    await service.notifyStatusChange({ ...occurrences["1"], status: "resolvido" });

    const list = await service.listForUser("u1");
    expect(list).toHaveLength(2);
    expect(list[0].body).toContain("resolvida");
  });

  test("markAsRead altera a notificação somente para o dono", async () => {
    await follows.follow("u1", "1");
    const [notification] = await service.notifyStatusChange(occurrences["1"]);

    await expect(
      service.markAsRead("u2", notification.id)
    ).resolves.toBeNull();
    await expect(
      service.markAsRead("u1", notification.id)
    ).resolves.toMatchObject({ id: notification.id, read: true });
    await expect(service.listForUser("u1")).resolves.toMatchObject([
      { id: notification.id, read: true },
    ]);
  });
});
