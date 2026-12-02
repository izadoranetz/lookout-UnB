const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
const CHUNK_SIZE = 100; // limite do Expo por requisição

/** Envia mensagens [{to, title, body, data}] pelo serviço de push do Expo. */
async function sendExpoPush(messages) {
  for (let i = 0; i < messages.length; i += CHUNK_SIZE) {
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(messages.slice(i, i + CHUNK_SIZE)),
    });
    if (!response.ok) {
      throw new Error(`Falha no serviço de push do Expo (${response.status})`);
    }
  }
}

module.exports = { sendExpoPush };
