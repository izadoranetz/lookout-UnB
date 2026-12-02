import { consultarEstatisticas } from "../../src/api/estatisticas";
import {
  estatisticasMes,
  estatisticasVazias,
} from "../../test-support/estatisticas";

describe("Cliente de estatísticas", () => {
  const urlApiOriginal = process.env.EXPO_PUBLIC_API_URL;

  afterEach(() => {
    jest.restoreAllMocks();
    if (urlApiOriginal === undefined) {
      delete process.env.EXPO_PUBLIC_API_URL;
    } else {
      process.env.EXPO_PUBLIC_API_URL = urlApiOriginal;
    }
  });

  it("monta a URL com período e inclui regiaoId apenas quando informado", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test/";
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    } as Response);

    await consultarEstatisticas({
      periodo: "mes",
      regiaoId: "darcy-ribeiro",
    });
    await consultarEstatisticas({ periodo: "semana" });

    expect(fetch).toHaveBeenNthCalledWith(
      1,
      "https://api.lookout.test/estatisticas?periodo=mes&regiaoId=darcy-ribeiro",
    );
    expect(fetch).toHaveBeenNthCalledWith(
      2,
      "https://api.lookout.test/estatisticas?periodo=semana",
    );
  });

  it("envia o token da sessão nas consultas autenticadas", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    } as Response);

    await consultarEstatisticas({
      periodo: "mes",
      token: "jwt-teste",
    });

    expect(fetch).toHaveBeenCalledWith(
      "https://api.lookout.test/estatisticas?periodo=mes",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer jwt-teste",
        }),
      }),
    );
  });

  it("TD13-R1 (cliente): 401 lança NaoAutenticadoError", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ error: "Usuário não autenticado" }),
    } as Response);

    await expect(
      consultarEstatisticas({ periodo: "mes" }),
    ).rejects.toMatchObject({ name: "NaoAutenticadoError" });
  });

  it("TD13-R2 (cliente): falha de rede e status 500 lançam ErroTecnicoError", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Falha de rede"))
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: "Erro interno" }),
      } as Response);

    const resultados = await Promise.allSettled([
      consultarEstatisticas({ periodo: "mes" }),
      consultarEstatisticas({ periodo: "ano" }),
    ]);

    expect(resultados[0]).toMatchObject({
      status: "rejected",
      reason: { name: "ErroTecnicoError" },
    });
    expect(resultados[1]).toMatchObject({
      status: "rejected",
      reason: { name: "ErroTecnicoError" },
    });
  });

  it("TD13-R3/R4 (cliente): devolve respostas vazia e completa sem alterar o JSON", async () => {
    process.env.EXPO_PUBLIC_API_URL = "https://api.lookout.test";
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => estatisticasVazias,
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => estatisticasMes,
      } as Response);

    const respostaVazia = await consultarEstatisticas({ periodo: "mes" });
    const respostaCompleta = await consultarEstatisticas({ periodo: "mes" });

    expect(respostaVazia).toEqual(estatisticasVazias);
    expect(respostaCompleta).toEqual(estatisticasMes);
  });
});
