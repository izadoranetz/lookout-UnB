const { createMemoryStore } = require("../jsonStore");
const { createFollowService } = require("../followService");
const { makeLookup } = require("../testHelpers");

describe("followService (US9)", () => {
  let service;
  let occurrences;

  beforeEach(() => {
    const lookup = makeLookup();
    occurrences = lookup.occurrences;
    service = createFollowService({ store: createMemoryStore(), getOccurrence: lookup.getOccurrence });
  });

  test("segue uma ocorrência existente", async () => {
    expect(await service.follow("u1", "1")).toEqual({ following: true });
    expect(await service.isFollowing("u1", "1")).toBe(true);
  });

  test("seguir duas vezes não duplica", async () => {
    await service.follow("u1", "1");
    await service.follow("u1", "1");
    expect(await service.listFollowed("u1")).toHaveLength(1);
  });

  test("deixar de seguir remove da lista", async () => {
    await service.follow("u1", "1");
    expect(await service.unfollow("u1", "1")).toEqual({ following: false });
    expect(await service.listFollowed("u1")).toHaveLength(0);
  });

  test("deixar de seguir sem seguir não gera erro", async () => {
    await expect(service.unfollow("u1", "1")).resolves.toEqual({ following: false });
  });

  test("ocorrência inexistente retorna 404", async () => {
    await expect(service.follow("u1", "999")).rejects.toMatchObject({ status: 404 });
  });

  test("ocorrência excluída retorna 404", async () => {
    await expect(service.follow("u1", "3")).rejects.toMatchObject({ status: 404 });
  });

  test("lista só as ocorrências do próprio usuário, com o status atual", async () => {
    await service.follow("u1", "1");
    await service.follow("u1", "2");
    await service.follow("u2", "1");
    occurrences["1"].status = "em_andamento";

    const list = await service.listFollowed("u1");
    expect(list.map((o) => o.id).sort()).toEqual(["1", "2"]);
    expect(list.find((o) => o.id === "1").status).toBe("em_andamento");
  });

  test("ocorrência excluída depois de seguida some da lista", async () => {
    await service.follow("u1", "1");
    occurrences["1"].deleted = true;
    expect(await service.listFollowed("u1")).toHaveLength(0);
  });
});
