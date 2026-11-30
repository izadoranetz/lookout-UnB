/**
 * Cliente da API. Em celular de verdade, "localhost" não funciona:
 * crie app-mobile/.env com  EXPO_PUBLIC_API_URL=http://IP_DO_SEU_PC:3000
 * (emulador Android: http://10.0.2.2:3000).
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// TODO: trocar pelo id do usuário logado quando o login (US2) estiver pronto.
export const CURRENT_USER_ID = '1';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': CURRENT_USER_ID,
        ...((options.headers as Record<string, string>) ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, `Não foi possível conectar a ${API_URL}. Tente novamente mais tarde.`);
  }
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, body?.error ?? 'Erro técnico. Tente novamente mais tarde.');
  }
  return body as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Erro técnico. Tente novamente mais tarde.';
}
