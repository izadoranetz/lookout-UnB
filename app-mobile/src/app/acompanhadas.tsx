import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { api, errorMessage } from '../lib/api';
import { Occurrence, STATUS_LABEL, typeLabel } from '../lib/types';

export default function AcompanhadasScreen() {
  const [items, setItems] = useState<Occurrence[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await api<{ occurrences: Occurrence[] }>('/me/follows');
      setItems(data.occurrences);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Acompanhadas', headerShown: true }} />
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Acompanhadas' }} />
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.error}>{error}</Text>
          <Pressable onPress={load}>
            <Text style={styles.retry}>Tentar novamente</Text>
          </Pressable>
        </View>
      )}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        ListEmptyComponent={
          !error ? (
            <Text style={styles.empty}>
              Você ainda não acompanha nenhuma ocorrência. Abra uma ocorrência no mapa e toque em
              “Acompanhar”.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            // TODO: ajustar a rota para a tela de detalhes da ocorrência (Pessoa 3).
            onPress={() => router.push(`/ocorrencia/${item.id}` as never)}>
            <Text style={styles.type}>{typeLabel(item.type)}</Text>
            <Text style={styles.status}>{STATUS_LABEL[item.status] ?? item.status}</Text>
            {item.description ? (
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ccc' },
  type: { fontSize: 16, fontWeight: '600' },
  status: { marginTop: 2, color: '#1f4e8c', fontWeight: '500' },
  description: { marginTop: 4, color: '#555' },
  empty: { padding: 24, color: '#555', fontSize: 15, lineHeight: 22 },
  errorBox: { padding: 16, backgroundColor: '#fdecea' },
  error: { color: '#b00020' },
  retry: { marginTop: 6, color: '#1f4e8c', fontWeight: '600' },
});
