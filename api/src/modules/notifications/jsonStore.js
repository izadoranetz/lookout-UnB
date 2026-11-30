const fs = require("fs");
const path = require("path");

const emptyData = () => ({
  follows: [],
  preferences: [],
  deviceTokens: [],
  notifications: [],
});

/** Armazenamento em arquivo JSON (decisão do grupo: sem banco de dados). */
function createJsonStore(filePath) {
  return {
    read() {
      try {
        return { ...emptyData(), ...JSON.parse(fs.readFileSync(filePath, "utf8")) };
      } catch {
        return emptyData();
      }
    },
    write(data) {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    },
  };
}

/** Mesma interface do store em arquivo, mas só em memória (usado nos testes). */
function createMemoryStore() {
  let data = emptyData();
  return {
    read: () => structuredClone(data),
    write: (next) => {
      data = structuredClone(next);
    },
  };
}

module.exports = { createJsonStore, createMemoryStore };
