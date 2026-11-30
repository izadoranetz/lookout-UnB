const usuarioService = require("../services/usuarios.service");

async function criar(request, response) {
    try {
        const usuario = await usuarioService.criar(request.body);
        response.status(201).json(usuario);
    } catch (error) {
        const status = error.statusCode || 500;
        response.status(status).json({ error: error.message });
    }
}

module.exports = { criar };