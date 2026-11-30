const crypto = require("node:crypto");
const usuarioRepository = require("../repositories/usuarios.repository");

async function criar(data) {
    // TODO (próximos testes): validar os campos, checar duplicidade e gravar a senha com hash.
    const usuario = {
        id: crypto.randomUUID(),
        nomeUsuario: data.nomeUsuario,
        email: data.email,
        perfil: "usuario",
        criadoEm: new Date().toISOString(),
    };

    await usuarioRepository.criar(usuario);
    return usuario;
}

module.exports = { criar };