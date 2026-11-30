jest.mock("../src/repositories/usuarios.repository", () => ({
    criar: jest.fn(),
    listar: jest.fn(),
}));

const request = require("supertest");
const app = require("../src/app");
const usuarioRepository = require("../src/repositories/usuarios.repository");
const { usuarios } = require("../test-support/fixtures");

// T07 (US1 / UC01 / TD01): testes do cadastro de usuário.

const dadosValidos = {
    nomeUsuario: "maria",
    email: "maria@unb.br",
    senha: "senha1234",
};

describe("POST /usuarios (cadastro de usuário)", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        usuarioRepository.listar.mockResolvedValue(usuarios);
        usuarioRepository.criar.mockResolvedValue(undefined);
    });

    it("cadastro válido retorna 201 com os dados públicos do usuário", async () => {
        const response = await request(app).post("/usuarios").send(dadosValidos);

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            nomeUsuario: "maria",
            email: "maria@unb.br",
            perfil: "usuario",
        });
        expect(response.body.id).toEqual(expect.any(String));
        expect(response.body.criadoEm).toEqual(expect.any(String));
    });

    it("grava a senha com hash, nunca em texto puro", async () => {
        await request(app).post("/usuarios").send(dadosValidos);

        expect(usuarioRepository.criar).toHaveBeenCalledTimes(1);
        const gravado = usuarioRepository.criar.mock.calls[0][0];

        expect(gravado.senhaHash).toEqual(expect.any(String));
        expect(gravado.senhaHash).not.toBe("");
        expect(JSON.stringify(gravado)).not.toContain(dadosValidos.senha);
    });
    it("a resposta não devolve a senha nem o hash", async () => {
        const response = await request(app).post("/usuarios").send(dadosValidos);

        expect(response.status).toBe(201);
        const camposComSenha = Object.keys(response.body).filter((campo) =>
            /senha/i.test(campo)
        );
        expect(camposComSenha).toEqual([]);
        expect(JSON.stringify(response.body)).not.toContain(dadosValidos.senha);
    });
    it("e-mail já utilizado retorna 409", async () => {
        const response = await request(app)
            .post("/usuarios")
            .send({ ...dadosValidos, email: usuarios[0].email });

        expect(response.status).toBe(409);
        expect(response.body.error).toBe("Este e-mail já está em uso");
        expect(usuarioRepository.criar).not.toHaveBeenCalled();
    });
    it("nome de usuário já utilizado retorna 409", async () => {
        const response = await request(app)
            .post("/usuarios")
            .send({ ...dadosValidos, nomeUsuario: usuarios[0].nomeUsuario });

        expect(response.status).toBe(409);
        expect(response.body.error).toBe("Este nome de usuário já está em uso");
        expect(usuarioRepository.criar).not.toHaveBeenCalled();
    });
    it.each([
        ["curta demais (menos de 8 caracteres)", "abc123"],
        ["só com letras", "somenteletras"],
        ["só com números", "12345678"],
    ])("senha fraca (%s) retorna 400", async (_descricao, senha) => {
        const response = await request(app)
            .post("/usuarios")
            .send({ ...dadosValidos, senha });

        expect(response.status).toBe(400);
        expect(response.body.error).toBe(
            "A senha deve ter no mínimo 8 caracteres, com letras e números"
        );
        expect(usuarioRepository.criar).not.toHaveBeenCalled();
    });
    it.each([
        ["nomeUsuario", undefined],
        ["email", undefined],
        ["senha", undefined],
        ["nomeUsuario", "   "],
        ["email", ""],
    ])(
        "campo obrigatório ausente ou em branco (%s: %p) retorna 400",
        async (campo, valor) => {
            const response = await request(app)
                .post("/usuarios")
                .send({ ...dadosValidos, [campo]: valor });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe("Preencha todos os campos obrigatórios");
            expect(usuarioRepository.criar).not.toHaveBeenCalled();
        }
    );

    it("requisição sem corpo retorna 400", async () => {
        const response = await request(app).post("/usuarios");

        expect(response.status).toBe(400);
        expect(response.body.error).toBe("Preencha todos os campos obrigatórios");
        expect(usuarioRepository.criar).not.toHaveBeenCalled();
    });
    it.each(["joana@@unb.br", "joana.unb.br", "joana@", "@unb.br"])(
        "e-mail fora do padrão (%s) retorna 400",
        async (email) => {
            const response = await request(app)
                .post("/usuarios")
                .send({ ...dadosValidos, email });

            expect(response.status).toBe(400);
            expect(response.body.error).toBe("Informe um e-mail válido");
            expect(usuarioRepository.criar).not.toHaveBeenCalled();
        }
    );
    it("normaliza e-mail (minúsculas, sem espaços) e nome de usuário (sem espaços) antes de gravar", async () => {
        const response = await request(app)
            .post("/usuarios")
            .send({
                ...dadosValidos,
                nomeUsuario: "  maria  ",
                email: "  Maria@UNB.br  ",
            });

        expect(response.status).toBe(201);
        expect(response.body).toMatchObject({
            nomeUsuario: "maria",
            email: "maria@unb.br",
        });

        const gravado = usuarioRepository.criar.mock.calls[0][0];
        expect(gravado.nomeUsuario).toBe("maria");
        expect(gravado.email).toBe("maria@unb.br");
    });

    it.each(["JOANA@UNB.BR", "  joana@unb.br  "])(
        "e-mail repetido com maiúsculas ou espaços (%p) retorna 409",
        async (email) => {
            const response = await request(app)
                .post("/usuarios")
                .send({ ...dadosValidos, email });

            expect(response.status).toBe(409);
            expect(response.body.error).toBe("Este e-mail já está em uso");
            expect(usuarioRepository.criar).not.toHaveBeenCalled();
        }
    );
});