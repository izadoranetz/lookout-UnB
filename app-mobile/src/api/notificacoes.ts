import { requisitarAutenticado } from "./requisitarAutenticado";

export type Notificacao = {
  id: string;
  userId: string;
  occurrenceId: string;
  kind: "status" | "new";
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export type OcorrenciaAcompanhavel = {
  id: string;
  type: string;
  description: string;
  lat: number | null;
  lng: number | null;
  status: string;
  createdAt: string;
};

export type PreferenciasNotificacao = {
  types: string[];
  center: { lat: number; lng: number };
  radiusKm: number;
};

export async function listarNotificacoes(token: string | null) {
  const resposta = await requisitarAutenticado<{
    notifications: Notificacao[];
  }>("/me/notifications", token);
  return resposta.notifications;
}

export async function marcarNotificacaoLida(
  token: string | null,
  notificacaoId: string,
) {
  const resposta = await requisitarAutenticado<{
    notification: Notificacao;
  }>(`/me/notifications/${encodeURIComponent(notificacaoId)}/read`, token, {
    method: "PATCH",
  });
  return resposta.notification;
}

export async function listarOcorrenciasAcompanhaveis(token: string | null) {
  const resposta = await requisitarAutenticado<{
    occurrences: OcorrenciaAcompanhavel[];
  }>("/occurrences", token);
  return resposta.occurrences;
}

export async function listarAcompanhamentos(token: string | null) {
  const resposta = await requisitarAutenticado<{
    occurrences: OcorrenciaAcompanhavel[];
  }>("/me/follows", token);
  return resposta.occurrences;
}

export async function acompanharOcorrencia(
  token: string | null,
  ocorrenciaId: string,
) {
  await requisitarAutenticado(
    `/occurrences/${encodeURIComponent(ocorrenciaId)}/follow`,
    token,
    { method: "POST" },
  );
}

export async function deixarDeAcompanharOcorrencia(
  token: string | null,
  ocorrenciaId: string,
) {
  await requisitarAutenticado(
    `/occurrences/${encodeURIComponent(ocorrenciaId)}/follow`,
    token,
    { method: "DELETE" },
  );
}

export async function obterPreferenciasNotificacao(token: string | null) {
  const resposta = await requisitarAutenticado<{
    preferences: PreferenciasNotificacao | null;
  }>("/me/notification-preferences", token);
  return resposta.preferences;
}

export async function salvarPreferenciasNotificacao(
  token: string | null,
  preferencias: PreferenciasNotificacao,
) {
  const resposta = await requisitarAutenticado<{
    preferences: PreferenciasNotificacao;
  }>("/me/notification-preferences", token, {
    method: "PUT",
    body: JSON.stringify(preferencias),
  });
  return resposta.preferences;
}
