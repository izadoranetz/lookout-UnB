const express = require("express");
const {
    login,
    MENSAGEM_CREDENCIAIS_INVALIDAS,
} = require("../services/auth.service");

const router = express.Router();

// POST /auth/login  (rota pública)
router.post("/login", async (request, response, next) => {
    try {
        const { email, senha } = request.body || {};

        if (!email || !senha) {
            return response
                .status(400)
                .json({ error: "Informe e-mail e senha." });
        }

        const resultado = await login({ email, senha });

        if (!resultado) {
            return response
                .status(401)
                .json({ error: MENSAGEM_CREDENCIAIS_INVALIDAS });
        }

        return response.status(200).json(resultado);
    } catch (erro) {
        return next(erro);
    }
});

module.exports = router;