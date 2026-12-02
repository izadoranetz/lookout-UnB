const express = require("express");
const { HttpError } = require("./errors");

/**
 * Rotas de acompanhamento, preferências e notificações.
 * O id do usuário vem de `req.user.id` (middleware de autenticação, US2).
 * Identidade exclusivamente fornecida pelo middleware autenticado.
 */
function requireUser(req, res, next) {
  const id = req.user?.id;
  if (!id) return res.status(401).json({ error: "Não autenticado" });
  req.userId = String(id);
  next();
}

function createNotificationsRouter({ followService, preferencesService, tokenService, notificationService }) {
  const router = express.Router();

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

  router.delete("/me/push-token", requireUser, async (req, res) => {
    await tokenService.remove(req.userId, req.body?.token);
    res.status(204).end();
  });

  router.patch("/me/notifications/:id/read", requireUser, async (req,res) => {
    res.json(await notificationService.markRead(req.userId,req.params.id));
  });

  router.get("/me/notifications", requireUser, async (req, res) => {
    res.json({ notifications: await notificationService.listForUser(req.userId) });
  });

   
  router.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
    console.error(err);
    res.status(500).json({ error: "Erro interno do servidor" });
  });

  return router;
}

module.exports = { createNotificationsRouter };
