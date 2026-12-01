const { createMemoryStore } = require("../jsonStore");
const { createPreferencesService } = require("../preferencesService");

describe("preferencesService (US11)", () => {
  let service;
  const valid = {
    types: ["infraestrutura", "acidente"],
    center: { lat: -15.7633, lng: -47.87 },
    radiusKm: 3,
  };

  beforeEach(() => {
    service = createPreferencesService({ store: createMemoryStore() });
  });

  test("salva preferências válidas", async () => {
    const saved = await service.save("u1", valid);
    expect(saved).toMatchObject({ userId: "u1", types: valid.types, radiusKm: 3 });
    expect(await service.get("u1")).toEqual(saved);
  });

  test("sem tipo selecionado retorna 400", async () => {
    await expect(service.save("u1", { ...valid, types: [] })).rejects.toMatchObject({ status: 400 });
  });

  test("sem região definida retorna 400", async () => {
    await expect(service.save("u1", { types: valid.types })).rejects.toMatchObject({ status: 400 });
  });

  test("raio inválido ou coordenada fora do intervalo retorna 400", async () => {
    await expect(service.save("u1", { ...valid, radiusKm: 0 })).rejects.toMatchObject({ status: 400 });
    await expect(
      service.save("u1", { ...valid, center: { lat: 123, lng: 0 } }),
    ).rejects.toMatchObject({ status: 400 });
  });

  test("cada usuário tem uma preferência e salvar de novo substitui", async () => {
    await service.save("u1", valid);
    await service.save("u1", { ...valid, types: ["acidente"] });
    expect((await service.get("u1")).types).toEqual(["acidente"]);
  });

  test("remover apaga a preferência", async () => {
    await service.save("u1", valid);
    await service.remove("u1");
    expect(await service.get("u1")).toBeNull();
  });

  test("usuário sem preferência recebe null", async () => {
    expect(await service.get("ninguem")).toBeNull();
  });
});
