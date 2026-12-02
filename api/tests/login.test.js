const request = require("supertest");
const jwt = require("jsonwebtoken");

// Segredo usado pelos testes. O backend (T12) deve ler o segredo de JWT_SECRET.
process.env.JWT_SECRET = "segredo-de-teste";

// Repositório em memória: os testes não escrevem no arquivo JSON real.
jest.mock("../src/repositories/usuarios.repository", () => {
    let usuarios = [];
    return {
        listar: async () => usuarios,
        criar: async (usuario) => {
            usuarios.push(usuario);
            return usuario;
        },
        obterPorNomeUsuario: async (nomeUsuario) =>
            usuarios.find((u) => u.nomeUsuario === nomeUsuario) || null,
        obterPorEmail: async (email) =>
            usuarios.find((u) => u.email === email) || null,
        __limpar: () => {
            usuarios = [];
        },
    };
});

const repositorio = require("../src/repositories/usuarios.repository");
const { criarApp } = require("../src/app");
const { autenticarJwt } = require("../src/middlewares/autenticacao");

// Ajuste estes caminhos se o endpoint de login ou a rota de admin forem outros.
const ROTA_LOGIN = "/auth/login";
const ROTA_CADASTRO = "/usuarios";
const ROTA_ADMIN = "/admin/ocorrencias";

const USUARIO = {
    nomeUsuario: "maria",
    email: "maria@unb.br",
    senha: "Senha1234",
};

describe("Login de usuário (UC02, US2, TD02, TD03)", () => {
    let app;

    beforeEach(async () => {
        repositorio.__limpar();
        app = criarApp({ autenticar: autenticarJwt });

        // Cria a conta pelo cadastro, para a senha ser gravada em hash como no sistema real.
        await request(app).post(ROTA_CADASTRO).send(USUARIO);
    });

    test("credenciais válidas retornam 200 e um token, sem expor a senha", async () => {
        const resposta = await request(app)
            .post(ROTA_LOGIN)
            .send({ email: USUARIO.email, senha: USUARIO.senha });

        expect(resposta.status).toBe(200);
        expect(typeof resposta.body.token).toBe("string");
        expect(resposta.body.token.length).toBeGreaterThan(0);
        expect(JSON.stringify(resposta.body)).not.toContain(USUARIO.senha);
        expect(resposta.body.senha).toBeUndefined();
    });

    test("senha errada retorna 401 com mensagem genérica", async () => {
        const resposta = await request(app)
            .post(ROTA_LOGIN)
            .send({ email: USUARIO.email, senha: "SenhaErrada99" });

        expect(resposta.status).toBe(401);
        expect(resposta.body.token).toBeUndefined();
        expect(resposta.body.error).toMatch(/inv[aá]lidos/i);
    });

    test("usuário inexistente retorna 401 com a mesma mensagem da senha errada", async () => {
        const senhaErrada = await request(app)
            .post(ROTA_LOGIN)
            .send({ email: USUARIO.email, senha: "SenhaErrada99" });

        const inexistente = await request(app)
            .post(ROTA_LOGIN)
            .send({ email: "ninguem@unb.br", senha: "Senha1234" });

        expect(inexistente.status).toBe(401);
        expect(inexistente.body.token).toBeUndefined();
        // Não pode revelar qual dos dois dados está errado.
        expect(inexistente.body.error).toBe(senhaErrada.body.error);
    });

    test("token ausente em rota protegida retorna 401", async () => {
        const resposta = await request(app).get(ROTA_ADMIN);

        expect(resposta.status).toBe(401);
    });

    test("token expirado retorna 401", async () => {
        const tokenExpirado = jwt.sign(
            { id: "1", perfil: "usuario" },
            process.env.JWT_SECRET,
            { expiresIn: -60 },
        );

        const resposta = await request(app)
            .get(ROTA_ADMIN)
            .set("Authorization", `Bearer ${tokenExpirado}`);

        expect(resposta.status).toBe(401);
    });

    test("token válido não é tratado como não autenticado", async () => {
        // Token assinado direto no teste, sem depender do endpoint de login.
        // Hoje o bloquearSemLogin responde 401 a tudo, então este teste deve falhar
        // até existir um middleware que valide o JWT e preencha request.user.
        const tokenValido = jwt.sign(
            { id: "1", perfil: "usuario" },
            process.env.JWT_SECRET,
            { expiresIn: "1h" },
        );

        const resposta = await request(app)
            .get(ROTA_ADMIN)
            .set("Authorization", `Bearer ${tokenValido}`);

        expect(resposta.status).not.toBe(401);
    });

    test("token ausente e token expirado têm mensagens diferentes (TD03)", async () => {
        const tokenExpirado = jwt.sign(
            { id: "1", perfil: "usuario" },
            process.env.JWT_SECRET,
            { expiresIn: -60 },
        );

        const ausente = await request(app).get(ROTA_ADMIN);
        const expirado = await request(app)
            .get(ROTA_ADMIN)
            .set("Authorization", `Bearer ${tokenExpirado}`);

        // A TD03 separa "token ausente" de "sessão expirada (volta ao login)".
        expect(ausente.body.error).toBeDefined();
        expect(expirado.body.error).toBeDefined();
        expect(expirado.body.error).not.toBe(ausente.body.error);
    });

    test("usuário comum acessando rota de administrador retorna 403", async () => {
        const login = await request(app)
            .post(ROTA_LOGIN)
            .send({ email: USUARIO.email, senha: USUARIO.senha });

        const resposta = await request(app)
            .get(ROTA_ADMIN)
            .set("Authorization", `Bearer ${login.body.token}`);

        expect(resposta.status).toBe(403);
    });

    test("token administrativo preserva as áreas atribuídas ao usuário", async () => {
        const [usuario] = await repositorio.listar();
        usuario.perfil = "administrador";
        usuario.areasIds = ["area-1"];

        const login = await request(app)
            .post(ROTA_LOGIN)
            .send({ email: USUARIO.email, senha: USUARIO.senha });
        const payload = jwt.verify(login.body.token, process.env.JWT_SECRET);
        const requestAutenticada = {
            headers: { authorization: `Bearer ${login.body.token}` },
        };
        const responseAutenticada = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn().mockReturnThis(),
        };
        const next = jest.fn();

        autenticarJwt(requestAutenticada, responseAutenticada, next);

        expect(payload.areasIds).toEqual(["area-1"]);
        expect(requestAutenticada.user).toEqual({
            id: usuario.id ?? usuario.nomeUsuario,
            perfil: "administrador",
            areasIds: ["area-1"],
        });
        expect(next).toHaveBeenCalledTimes(1);
    });
});