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
  const arquivo = () => typeof filePath === "function" ? filePath() : filePath;
  return {
    read() {
      try {
        return { ...emptyData(), ...JSON.parse(fs.readFileSync(arquivo(), "utf8")) };
      } catch (erro) {
        if (erro.code === "ENOENT") return emptyData();
        throw erro;
      }
    },
    write(data) {
      const destino = arquivo();
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      const temp = `${destino}.${require("node:crypto").randomUUID()}.tmp`;
      try { fs.writeFileSync(temp, JSON.stringify(data, null, 2), { mode: 0o600 }); fs.renameSync(temp, destino); }
      finally { fs.rmSync(temp, { force: true }); }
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
