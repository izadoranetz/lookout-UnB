const { HttpError } = require("./errors");

const isNumber = (value) => typeof value === "number" && Number.isFinite(value);

/** Preferências de notificação: tipos + região (ponto e raio) (US11, UC09, TD12). */
function createPreferencesService({ store, obterTipos } ) {
  function validate(input) {
    const { types, center, radiusKm } = input && typeof input === "object" ? input : {};
    if (!Array.isArray(types) || types.length === 0 || !types.every((t) => typeof t === "string" && t)) {
      throw new HttpError(400, "Selecione ao menos um tipo de ocorrência");
    }
    const validCenter =
      center &&
      isNumber(center.lat) &&
      isNumber(center.lng) &&
      Math.abs(center.lat) <= 90 &&
      Math.abs(center.lng) <= 180;
    if (!validCenter || !isNumber(radiusKm) || radiusKm <= 0 || radiusKm > 20000) {
      throw new HttpError(400, "Defina a região de interesse (ponto e raio)");
    }
  }

  async function save(userId, input) {
    validate(input);
    const ativos = obterTipos ? (await obterTipos()).filter(t=>t.ativo) : null;
    const tipoIds = ativos ? input.types.map(nome=>ativos.find(t=>t.nome===nome)?.id) : null;
    if(tipoIds && tipoIds.some(id=>!id)) throw new HttpError(400,"Selecione apenas tipos ativos");
    const preferences = {
      userId: String(userId),
      types: [...new Set(input.types)],
      center: { lat: input.center.lat, lng: input.center.lng },
      radiusKm: input.radiusKm,
      ...(tipoIds ? { tipoIds:[...new Set(tipoIds)] } : {}),
    };
    const data = store.read();
    data.preferences = data.preferences.filter((p) => p.userId !== preferences.userId);
    data.preferences.push(preferences);
    store.write(data);
    return preferences;
  }

  async function get(userId) {
    const p=store.read().preferences.find((p) => p.userId === String(userId)) || null;
    if(p?.tipoIds && obterTipos){const tipos=(await obterTipos()).filter(t=>t.ativo&&p.tipoIds.includes(t.id));return {...p,types:tipos.map(t=>t.nome)};}
    return p;
  }

  async function remove(userId) {
    const data = store.read();
    data.preferences = data.preferences.filter((p) => p.userId !== String(userId));
    store.write(data);
  }

  return { save, get, remove };
}

module.exports = { createPreferencesService };
