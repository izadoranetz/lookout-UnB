const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const repositorio = require("../repositories/usuarios.repository");

const MENSAGEM_CREDENCIAIS_INVALIDAS =
    "E-mail ou senha inválidos. Confira os dados e tente de novo.";

function obterSegredo() {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET não definido");
    }
    return process.env.JWT_SECRET;
}

function carregarBcrypt() {
    for (const nome of ["bcryptjs", "bcrypt"]) {
        try {
            return require(nome);
        } catch (_erro) {
            // tenta o próximo
        }
    }
    return null;
}

// Compara a senha com o hash gravado no cadastro (TD01).
// Se o cadastro usa outra forma de hash, troque só esta função.
async function verificarSenha(senha, hash) {
    if (typeof hash !== "string" || hash.length === 0) {
        return false;
    }

    // bcrypt: "$2a$...", "$2b$..."
    if (hash.startsWith("$2")) {
        const bcrypt = carregarBcrypt();
        return bcrypt ? bcrypt.compare(senha, hash) : false;
    }

    // scrypt no formato "salt:hashHex"
    const [salt, esperadoHex] = hash.split(":");
    if (!salt || !esperadoHex) {
        return false;
    }
    const esperado = Buffer.from(esperadoHex, "hex");
    const calculado = crypto.scryptSync(senha, salt, esperado.length);
    return (
        calculado.length === esperado.length &&
        crypto.timingSafeEqual(calculado, esperado)
    );
}

function normalizarEmail(email) {
    return String(email ?? "").trim().toLowerCase();
}

/**
 * Autentica o usuário (UC02).
 * Devolve { token, usuario } em caso de sucesso, ou null se as credenciais
 * forem inválidas. Não diferencia e-mail inexistente de senha errada.
 */
async function login({ email, senha }) {
    const emailNormalizado = normalizarEmail(email);
    const usuarios = await repositorio.listar();
    const usuario = usuarios.find(
        (item) => normalizarEmail(item.email) === emailNormalizado,
    );

    const hash = usuario ? (usuario.senhaHash ?? usuario.senha) : null;
    const senhaCorreta = usuario
        ? await verificarSenha(String(senha ?? ""), hash)
        : false;

    if (!usuario || !senhaCorreta) {
        return null;
    }

    // Se o cadastro ainda não grava "id", usa o nome de usuário como identificador.
    const id = usuario.id ?? usuario.nomeUsuario;
    const perfil = usuario.perfil || "usuario";
    const areasIds = Array.isArray(usuario.areasIds) ? usuario.areasIds : [];

    const token = jwt.sign({ id, perfil, areasIds }, obterSegredo(), {
        expiresIn: process.env.JWT_EXPIRES_IN || "8h",
    });

    return {
        token,
        usuario: {
            id,
            nomeUsuario: usuario.nomeUsuario,
            email: usuario.email,
            perfil,
        },
    };
}

module.exports = { login, MENSAGEM_CREDENCIAIS_INVALIDAS };