import { router } from 'expo-router';
import { useEffect } from 'react';

import { setupNotifications } from '../lib/pushNotifications';

/** Chamar uma vez no layout raiz (src/app/_layout.tsx), depois do login. */
export function useNotificationSetup() {
  useEffect(() => {
    let cleanup = () => {};
    let cancelled = false;

    // TODO: ajustar a rota para a tela de detalhes da ocorrência (Pessoa 3).
    setupNotifications((id) => router.push(`/ocorrencia/${id}` as never)).then((fn) => {
      if (cancelled) fn();
      else cleanup = fn;
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);
}
