const crypto = require("node:crypto");
const { promisify } = require("node:util");
const usuarioRepository = require("../repositories/usuarios.repository");

const scrypt = promisify(crypto.scrypt);

// Guarda "salt:hash" (hexadecimal). O salt é aleatório por usuário.
async function gerarHash(senha) {
    const salt = crypto.randomBytes(16).toString("hex");
    const derivada = await scrypt(senha, salt, 64);
    return `${salt}:${derivada.toString("hex")}`;
}

async function criar(data) {
    // TODO (próximos testes): validar os campos e checar duplicidade.
    const usuario = {
        id: crypto.randomUUID(),
        nomeUsuario: data.nomeUsuario,
        email: data.email,
        perfil: "usuario",
        senhaHash: await gerarHash(data.senha),
        criadoEm: new Date().toISOString(),
    };

    await usuarioRepository.criar(usuario);
    return usuario;
}

module.exports = { criar };