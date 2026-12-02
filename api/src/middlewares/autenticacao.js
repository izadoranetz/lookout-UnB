const jwt = require("jsonwebtoken");

const PERFIL_ADMIN = "administrador";

function obterSegredo() {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET não definido");
    }
    return process.env.JWT_SECRET;
}

// Valida o JWT do header "Authorization: Bearer <token>" e preenche request.user (TD03).
function autenticarJwt(request, response, next) {
    const [esquema, token] = (request.headers.authorization || "").split(" ");

    if (esquema !== "Bearer" || !token) {
        return response.status(401).json({ error: "Token ausente" });
    }

    const segredo = obterSegredo();

    try {
        const payload = jwt.verify(token, segredo);
        request.user = {
            id: payload.id,
            perfil: payload.perfil,
            areasIds: Array.isArray(payload.areasIds) ? payload.areasIds : [],
        };
        return next();
    } catch (erro) {
        if (erro.name === "TokenExpiredError") {
            return response
                .status(401)
                .json({ error: "Sessão expirada. Entre novamente." });
        }
        return response.status(401).json({ error: "Token inválido" });
    }
}

// Deve vir depois do autenticarJwt. Usuário sem o perfil exigido recebe 403.
function exigirPerfil(perfil) {
    return function verificarPerfil(request, response, next) {
        if (request.user?.perfil !== perfil) {
            return response.status(403).json({ error: "Acesso negado" });
        }
        return next();
    };
}

module.exports = { autenticarJwt, exigirPerfil, PERFIL_ADMIN };