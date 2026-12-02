const crypto = require("node:crypto");
const { promisify } = require("node:util");
const usuarioRepository = require("../repositories/usuarios.repository");

const scrypt = promisify(crypto.scrypt);

// Formato básico: algo@dominio.ext, sem espaços e com um único "@".
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function criarErro(mensagem, statusCode) {
    const error = new Error(mensagem);
    error.statusCode = statusCode;
    return error;
}

function preenchido(valor) {
    return typeof valor === "string" && valor.trim() !== "";
}

// Mínimo de 8 caracteres, com ao menos uma letra e um número.
function senhaValida(senha) {
    return (
        typeof senha === "string" &&
        senha.length >= 8 && senha.length <= 512 &&
        /\p{L}/u.test(senha) &&
        /\d/.test(senha)
    );
}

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
    if (
        !data ||
        typeof data !== "object" ||
        !preenchido(data.nomeUsuario) ||
        !preenchido(data.email) ||
        !preenchido(data.senha)
    ) {
        throw criarErro("Preencha todos os campos obrigatórios", 400);
    }

    // Normalização: sem espaços nas pontas e e-mail sempre em minúsculas.
    const nomeUsuario = data.nomeUsuario.trim();
    const email = data.email.trim().toLowerCase();

    if (email.length > 254 || !FORMATO_EMAIL.test(email)) {
        throw criarErro("Informe um e-mail válido", 400);
    }

    if (!senhaValida(data.senha)) {
        throw criarErro(
            "A senha deve ter no mínimo 8 caracteres, com letras e números",
            400
        );
    }

    if (nomeUsuario.length > 80) throw criarErro("Nome de usuário muito longo", 400);

    const usuariosExistentes = await usuarioRepository.listar();

    if (
        usuariosExistentes.some((existente) => existente.email.toLowerCase() === email)
    ) {
        throw criarErro("Este e-mail já está em uso", 409);
    }

    if (
        usuariosExistentes.some((existente) => existente.nomeUsuario === nomeUsuario)
    ) {
        throw criarErro("Este nome de usuário já está em uso", 409);
    }

    const usuario = {
        id: crypto.randomUUID(),
        nomeUsuario,
        email,
        perfil: "usuario",
        senhaHash: await gerarHash(data.senha),
        criadoEm: new Date().toISOString(),
    };

    await usuarioRepository.criar(usuario);
    return paraPublico(usuario);
}

module.exports = { criar };