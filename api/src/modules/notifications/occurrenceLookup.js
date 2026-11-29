const fs = require("fs");
const path = require("path");

const OCCURRENCES_FILE = path.join(__dirname, "../../../data/occurrences.json");

/**
 * PROVISÓRIO: lê a ocorrência do arquivo api/data/occurrences.json (lista de objetos com `id`).
 * TROCAR por uma chamada ao módulo de ocorrências (Pessoa 2) quando ele existir.
 * Formato esperado: { id, type, status, lat, lng, userId, deleted? }
 */
async function getOccurrence(id) {
  try {
    const list = JSON.parse(fs.readFileSync(OCCURRENCES_FILE, "utf8"));
    return list.find((o) => String(o.id) === String(id)) || null;
  } catch {
    return null;
  }
}

module.exports = { getOccurrence };
