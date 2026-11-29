import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { api, errorMessage } from '../lib/api';

/**
 * Botão "Acompanhar" para a tela de detalhes da ocorrência (UC09).
 * Uso:  <FollowButton occurrenceId={ocorrencia.id} />
 */
export function FollowButton({ occurrenceId }: { occurrenceId: string }) {
  const [following, setFollowing] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ following: boolean }>(`/occurrences/${occurrenceId}/follow`)
      .then((result) => setFollowing(result.following))
      .catch(() => setFollowing(false));
  }, [occurrenceId]);

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      const result = await api<{ following: boolean }>(`/occurrences/${occurrenceId}/follow`, {
        method: following ? 'DELETE' : 'POST',
      });
      setFollowing(result.following);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (following === null) return <ActivityIndicator />;

  return (
    <View>
      <Pressable
        onPress={toggle}
        disabled={busy}
        style={[styles.button, following && styles.buttonActive, busy && styles.disabled]}>
        <Text style={[styles.label, following && styles.labelActive]}>
          {following ? 'Acompanhando' : 'Acompanhar'}
        </Text>
      </Pressable>
      {following && <Text style={styles.hint}>Toque de novo para deixar de acompanhar.</Text>}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { borderWidth: 1.5, borderColor: '#1f4e8c', borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  buttonActive: { backgroundColor: '#1f4e8c' },
  disabled: { opacity: 0.5 },
  label: { color: '#1f4e8c', fontSize: 16, fontWeight: '600' },
  labelActive: { color: '#fff' },
  hint: { marginTop: 6, color: '#666', fontSize: 13 },
  error: { marginTop: 6, color: '#b00020', fontSize: 14 },
});
