import { Platform } from 'react-native';

export interface UsuarioSessao {
    id: string;
    nomeUsuario: string;
    email: string;
    perfil: string;
}

export interface RespostaLogin {
    token: string;
    usuario: UsuarioSessao;
}

export interface DadosCadastro {
    nomeUsuario: string;
    email: string;
    senha: string;
}

const MENSAGEM_CONEXAO =
    'Não foi possível conectar ao servidor. Tente novamente mais tarde.';

/** Erro devolvido pela API (status HTTP) ou falha de conexão (sem status). */
export class ErroApi extends Error {
    status?: number;

    constructor(mensagem: string, status?: number) {
        super(mensagem);
        Object.setPrototypeOf(this, ErroApi.prototype);
        this.name = 'ErroApi';
        this.status = status;
    }
}

export function obterUrlApi() {
    if (process.env.EXPO_PUBLIC_API_URL) {
        return process.env.EXPO_PUBLIC_API_URL.replace(/\/$/, '');
    }
    if (Platform.OS === 'android') {
        return 'http://10.0.2.2:3000';
    }
    return 'http://localhost:3000';
}

async function enviar(caminho: string, corpo: unknown) {
    let resposta: Response;
    try {
        resposta = await fetch(`${obterUrlApi()}${caminho}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(corpo),
        });
    } catch {
        throw new ErroApi(MENSAGEM_CONEXAO);
    }

    let dados: Record<string, unknown> | null = null;
    try {
        dados = (await resposta.json()) as Record<string, unknown>;
    } catch {
        dados = null;
    }

    if (!resposta.ok) {
        const mensagem =
            typeof dados?.error === 'string'
                ? dados.error
                : 'Não foi possível concluir a operação. Tente novamente.';
        throw new ErroApi(mensagem, resposta.status);
    }

    return dados;
}

/** UC02: autentica e devolve o token e os dados do usuário. */
export async function login(email: string, senha: string) {
    const dados = await enviar('/auth/login', { email, senha });
    return dados as unknown as RespostaLogin;
}

/** UC01: cria a conta (POST /usuarios). */
export async function cadastrar(dados: DadosCadastro) {
    await enviar('/usuarios', dados);
}