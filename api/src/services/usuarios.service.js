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

// Só estes campos saem da API: a senha e o hash nunca são devolvidos.
function paraPublico({ id, nomeUsuario, email, perfil, criadoEm }) {
    return { id, nomeUsuario, email, perfil, criadoEm };
}

async function criar(data) {
    // TODO (próximos testes): validar os campos (senha, obrigatórios e formato do e-mail).
    const usuariosExistentes = await usuarioRepository.listar();

    if (usuariosExistentes.some((existente) => existente.email === data.email)) {
        const error = new Error("Este e-mail já está em uso");
        error.statusCode = 409;
        throw error;
    }

    if (
        usuariosExistentes.some(
            (existente) => existente.nomeUsuario === data.nomeUsuario
        )
    ) {
        const error = new Error("Este nome de usuário já está em uso");
        error.statusCode = 409;
        throw error;
    }

    const usuario = {
        id: crypto.randomUUID(),
        nomeUsuario: data.nomeUsuario,
        email: data.email,
        perfil: "usuario",
        senhaHash: await gerarHash(data.senha),
        criadoEm: new Date().toISOString(),
    };

    await usuarioRepository.criar(usuario);
    return paraPublico(usuario);
}

module.exports = { criar };