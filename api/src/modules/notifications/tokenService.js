const { HttpError } = require("./errors");

const EXPO_TOKEN = /^Expo(nent)?PushToken\[.+\]$/;

/** Guarda o token de notificação do aparelho (UC09: registrado quando o usuário entra no app). */
function createTokenService({ store }) {
  async function register(userId, token) {
    if (typeof token !== "string" || !EXPO_TOKEN.test(token)) {
      throw new HttpError(400, "Token de notificação inválido");
    }
    const data = store.read();
    // Um aparelho pertence a um usuário por vez.
    data.deviceTokens = data.deviceTokens.filter((t) => t.token !== token);
    data.deviceTokens.push({ userId: String(userId), token });
    store.write(data);
    return { registered: true };
  }

  async function tokensFor(userId) {
    return store
      .read()
      .deviceTokens.filter((t) => t.userId === String(userId))
      .map((t) => t.token);
  }

  async function remove(userId, token) {
    if (typeof token !== "string" || !EXPO_TOKEN.test(token)) throw new HttpError(400, "Token inválido");
    const data = store.read();
    data.deviceTokens = data.deviceTokens.filter(t => !(t.userId === String(userId) && t.token === token));
    store.write(data);
  }
  return { register, tokensFor, remove };
}

module.exports = { createTokenService };
