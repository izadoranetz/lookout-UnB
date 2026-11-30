import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { api, errorMessage } from '../lib/api';
import { NotificationItem } from '../lib/types';

export default function NotificacoesScreen() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await api<{ notifications: NotificationItem[] }>('/me/notifications');
      setItems(data.notifications);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Notificações', headerShown: true }} />
      {loading && <ActivityIndicator style={styles.loader} />}
      {error && (
        <Pressable style={styles.errorBox} onPress={load}>
          <Text style={styles.error}>{error}</Text>
          <Text style={styles.retry}>Tentar novamente</Text>
        </Pressable>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          !loading && !error ? (
            <Text style={styles.empty}>Nenhuma notificação por enquanto.</Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            // TODO: ajustar a rota para a tela de detalhes da ocorrência (Pessoa 3).
            onPress={() => router.push(`/ocorrencia/${item.occurrenceId}` as never)}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
            <Text style={styles.date}>{new Date(item.createdAt).toLocaleString('pt-BR')}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loader: { marginTop: 24 },
  card: { padding: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ccc' },
  title: { fontSize: 16, fontWeight: '600' },
  body: { marginTop: 2, color: '#333' },
  date: { marginTop: 4, color: '#777', fontSize: 12 },
  empty: { padding: 24, color: '#555', fontSize: 15 },
  errorBox: { padding: 16, backgroundColor: '#fdecea' },
  error: { color: '#b00020' },
  retry: { marginTop: 6, color: '#1f4e8c', fontWeight: '600' },
});
