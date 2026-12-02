const express = require("express");
const { HttpError } = require("./errors");

/**
 * Rotas de acompanhamento, preferências e notificações.
 * O id do usuário vem de `req.user.id` (middleware de autenticação, US2).
 * Enquanto o login não existe, aceita o header `x-user-id`. TROCAR depois.
 */
function requireUser(req, res, next) {
  const id = req.user?.id ?? req.get("x-user-id");
  if (!id) return res.status(401).json({ error: "Não autenticado" });
  req.userId = String(id);
  next();
}

function createNotificationsRouter({
  followService,
  preferencesService,
  tokenService,
  notificationService,
  listOccurrences,
}) {
  const router = express.Router();

  router.get("/occurrences", requireUser, async (req, res) => {
    res.json({
      occurrences: await listOccurrences(req.userId),
    });
  });

  router.get("/occurrences/:id/follow", requireUser, async (req, res) => {
    res.json({ following: await followService.isFollowing(req.userId, req.params.id) });
  });

  router.post("/occurrences/:id/follow", requireUser, async (req, res) => {
    res.json(await followService.follow(req.userId, req.params.id));
  });

  router.delete("/occurrences/:id/follow", requireUser, async (req, res) => {
    res.json(await followService.unfollow(req.userId, req.params.id));
  });

  router.get("/me/follows", requireUser, async (req, res) => {
    res.json({ occurrences: await followService.listFollowed(req.userId) });
  });

  router.get("/me/notification-preferences", requireUser, async (req, res) => {
    res.json({ preferences: await preferencesService.get(req.userId) });
  });

  router.put("/me/notification-preferences", requireUser, async (req, res) => {
    res.json({ preferences: await preferencesService.save(req.userId, req.body) });
  });

  router.delete("/me/notification-preferences", requireUser, async (req, res) => {
    await preferencesService.remove(req.userId);
    res.status(204).end();
  });

  router.post("/me/push-token", requireUser, async (req, res) => {
    res.json(await tokenService.register(req.userId, req.body?.token));
  });

  router.get("/me/notifications", requireUser, async (req, res) => {
    res.json({ notifications: await notificationService.listForUser(req.userId) });
  });

  router.patch("/me/notifications/:id/read", requireUser, async (req, res) => {
    const notification = await notificationService.markAsRead(
      req.userId,
      req.params.id
    );
    if (!notification) {
      return res.status(404).json({ error: "Notificação não encontrada" });
    }
    return res.json({ notification });
  });

  router.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: "Erro interno do servidor" });
  });

  return router;
}

module.exports = { createNotificationsRouter };
