const { HttpError } = require("./errors");

/**
 * Acompanhar ocorrências (US9, UC09, TD10).
 * `getOccurrence(id)` vem do módulo de ocorrências e devolve a ocorrência ou null.
 */
function createFollowService({ store, getOccurrence }) {
  const same = (follow, userId, occurrenceId) =>
    follow.userId === String(userId) && follow.occurrenceId === String(occurrenceId);

  async function follow(userId, occurrenceId) {
    const occurrence = await getOccurrence(occurrenceId);
    if (!occurrence || occurrence.deleted) {
      throw new HttpError(404, "Ocorrência não disponível");
    }
    const data = store.read();
    if (!data.follows.some((f) => same(f, userId, occurrenceId))) {
      data.follows.push({
        userId: String(userId),
        occurrenceId: String(occurrenceId),
        createdAt: new Date().toISOString(),
      });
      store.write(data);
    }
    return { following: true };
  }

  async function unfollow(userId, occurrenceId) {
    const data = store.read();
    const remaining = data.follows.filter((f) => !same(f, userId, occurrenceId));
    if (remaining.length !== data.follows.length) {
      data.follows = remaining;
      store.write(data);
    }
    return { following: false };
  }

  async function isFollowing(userId, occurrenceId) {
    return store.read().follows.some((f) => same(f, userId, occurrenceId));
  }

  /** Ocorrências acompanhadas, com o status atual, da mais recente para a mais antiga. */
  async function listFollowed(userId) {
    const mine = store
      .read()
      .follows.filter((f) => f.userId === String(userId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const result = [];
    for (const f of mine) {
      const occurrence = await getOccurrence(f.occurrenceId);
      if (occurrence && !occurrence.deleted) {
        result.push({ ...occurrence, followedAt: f.createdAt });
      }
    }
    return result;
  }

  return { follow, unfollow, isFollowing, listFollowed };
}

module.exports = { createFollowService };
