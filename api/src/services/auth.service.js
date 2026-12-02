const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const repositorio = require("../repositories/usuarios.repository");

const MENSAGEM_CREDENCIAIS_INVALIDAS =
    "E-mail ou senha inválidos. Confira os dados e tente de novo.";

const { obterSegredo } = require("../lib/sessoes");
const eventos = require("../repositories/eventos.repository");
const { usuarioPublico } = require("../lib/usuarioPublico");
const { promisify } = require("node:util");
const scrypt = promisify(crypto.scrypt);

// Compara a senha com o hash gravado no cadastro (TD01).
// Se o cadastro usa outra forma de hash, troque só esta função.
async function verificarSenha(senha, hash) {
    if (typeof hash !== "string" || hash.length === 0) {
        return false;
    }

    // O cadastro utiliza scrypt com salt aleatório e hash de 64 bytes.
    const [salt, esperadoHex, extra] = hash.split(":");
    if (extra !== undefined || !/^[0-9a-f]{32}$/i.test(salt || "") || !/^[0-9a-f]{128}$/i.test(esperadoHex || "")) return false;
    const esperado = Buffer.from(esperadoHex, "hex");
    const calculado = await scrypt(senha, salt, esperado.length);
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
    if (typeof email !== "string" || typeof senha !== "string" || senha.length > 512 || email.length > 254) return null;
    const emailNormalizado = normalizarEmail(email);
    const usuarios = await repositorio.listar();
    const usuario = usuarios.find(
        (item) => normalizarEmail(item.email) === emailNormalizado,
    );

    const hash = usuario?.senhaHash ?? usuario?.senha;
    // Faz o mesmo trabalho de derivação mesmo quando o e-mail não existe.
    const hashFicticio = `${"0".repeat(32)}:${"0".repeat(128)}`;
    const temHash = typeof hash === "string" && /^[0-9a-f]{32}:[0-9a-f]{128}$/i.test(hash);
    const senhaCorreta = await verificarSenha(senha, temHash ? hash : hashFicticio);
    if (!usuario || usuario.ativo === false || !temHash || !senhaCorreta) return null;

    // Se o cadastro ainda não grava "id", usa o nome de usuário como identificador.
    const id = usuario.id ?? usuario.nomeUsuario;
    const perfil = usuario.perfil || "usuario";

    const token = jwt.sign({ id, perfil }, obterSegredo(), {
        expiresIn: process.env.JWT_EXPIRES_IN || "8h",
        algorithm: "HS256", jwtid: crypto.randomUUID(),
    });

    try { await eventos.criar({ id: crypto.randomUUID(), usuarioId: id, tipo: "acesso", criadaEm: new Date().toISOString() }); } catch (erro) { console.error("Falha ao registrar acesso", erro.message); }
    return {
        token,
        usuario: await usuarioPublico(usuario),
    };
}

module.exports = { login, MENSAGEM_CREDENCIAIS_INVALIDAS };