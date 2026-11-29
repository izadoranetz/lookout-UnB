import Constants from 'expo-constants';
import * as Device from 'expo-device';

import { api } from './api';

type NotificationsModule = typeof import('expo-notifications');

/**
 * expo-notifications é carregado dentro de try/catch: se o Expo Go não suportar
 * push (Android), o app continua funcionando e a tela "Notificações" serve de alternativa.
 */
async function loadNotifications(): Promise<NotificationsModule | null> {
  try {
    return await import('expo-notifications');
  } catch {
    return null;
  }
}

async function getPushToken(Notifications: NotificationsModule): Promise<string | null> {
  if (!Device.isDevice) return null; // push só funciona em aparelho real

  const current = await Notifications.getPermissionsAsync();
  const status =
    current.status === 'granted' ? current.status : (await Notifications.requestPermissionsAsync()).status;
  if (status !== 'granted') return null; // UC09: permissão negada, segue sem push

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
  return data;
}

/**
 * Pede permissão, registra o token no servidor e abre a ocorrência ao tocar na notificação.
 * Devolve a função de limpeza do listener.
 */
export async function setupNotifications(onOpenOccurrence: (id: string) => void): Promise<() => void> {
  const Notifications = await loadNotifications();
  if (!Notifications) return () => {};

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });

    const token = await getPushToken(Notifications);
    if (token) await api('/me/push-token', { method: 'POST', body: JSON.stringify({ token }) });

    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const id = response.notification.request.content.data?.occurrenceId;
      if (id) onOpenOccurrence(String(id));
    });
    return () => subscription.remove();
  } catch (error) {
    console.warn('Notificações push indisponíveis:', error);
    return () => {};
  }
}
