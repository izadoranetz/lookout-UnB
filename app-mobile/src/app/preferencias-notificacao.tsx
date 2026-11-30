import * as Location from 'expo-location';
import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { api, errorMessage } from '../lib/api';
import { NotificationPreferences, OCCURRENCE_TYPES } from '../lib/types';

const RADIUS_OPTIONS = [1, 3, 5, 10];

export default function PreferenciasNotificacaoScreen() {
  const [types, setTypes] = useState<string[]>([]);
  const [center, setCenter] = useState<{ lat: number; lng: number } | null>(null);
  const [radiusKm, setRadiusKm] = useState(3);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    api<{ preferences: NotificationPreferences | null }>('/me/notification-preferences')
      .then(({ preferences }) => {
        if (preferences) {
          setTypes(preferences.types);
          setCenter(preferences.center);
          setRadiusKm(preferences.radiusKm);
        }
      })
      .catch((e) => setMessage({ text: errorMessage(e), ok: false }))
      .finally(() => setLoading(false));
  }, []);

  function toggleType(value: string) {
    setTypes((current) => (current.includes(value) ? current.filter((t) => t !== value) : [...current, value]));
  }

  async function useCurrentLocation() {
    setMessage(null);
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      setMessage({ text: 'Permita o acesso à localização nas configurações do aparelho para definir a região.', ok: false });
      return;
    }
    const position = await Location.getCurrentPositionAsync({});
    setCenter({ lat: position.coords.latitude, lng: position.coords.longitude });
  }

  async function save() {
    setMessage(null);
    if (types.length === 0) return setMessage({ text: 'Selecione ao menos um tipo de ocorrência.', ok: false });
    if (!center) return setMessage({ text: 'Defina a região de interesse.', ok: false });

    setSaving(true);
    try {
      await api('/me/notification-preferences', {
        method: 'PUT',
        body: JSON.stringify({ types, center, radiusKm }),
      });
      setMessage({ text: 'Preferências salvas.', ok: true });
    } catch (e) {
      setMessage({ text: errorMessage(e), ok: false });
    } finally {
      setSaving(false);
    }
  }

  async function clear() {
    try {
      await api('/me/notification-preferences', { method: 'DELETE' });
      setTypes([]);
      setCenter(null);
      setMessage({ text: 'Preferências removidas.', ok: true });
    } catch (e) {
      setMessage({ text: errorMessage(e), ok: false });
    }
  }

  if (loading) return <ActivityIndicator style={styles.loader} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: 'Preferências de notificação', headerShown: true }} />

      <Text style={styles.heading}>Tipos de ocorrência</Text>
      <View style={styles.chips}>
        {OCCURRENCE_TYPES.map((t) => {
          const selected = types.includes(t.value);
          return (
            <Pressable key={t.value} onPress={() => toggleType(t.value)} style={[styles.chip, selected && styles.chipOn]}>
              <Text style={[styles.chipText, selected && styles.chipTextOn]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.heading}>Região de interesse</Text>
      <Pressable onPress={useCurrentLocation} style={styles.secondary}>
        <Text style={styles.secondaryText}>Usar minha localização atual</Text>
      </Pressable>
      <Text style={styles.hint}>
        {center ? `Centro definido (${center.lat.toFixed(4)}, ${center.lng.toFixed(4)})` : 'Nenhuma região definida.'}
      </Text>

      <Text style={styles.heading}>Raio</Text>
      <View style={styles.chips}>
        {RADIUS_OPTIONS.map((km) => (
          <Pressable key={km} onPress={() => setRadiusKm(km)} style={[styles.chip, radiusKm === km && styles.chipOn]}>
            <Text style={[styles.chipText, radiusKm === km && styles.chipTextOn]}>{km} km</Text>
          </Pressable>
        ))}
      </View>

      {message && <Text style={[styles.message, message.ok ? styles.ok : styles.error]}>{message.text}</Text>}

      <Pressable onPress={save} disabled={saving} style={[styles.primary, saving && styles.disabled]}>
        <Text style={styles.primaryText}>Salvar preferências</Text>
      </Pressable>
      <Pressable onPress={clear} style={styles.link}>
        <Text style={styles.linkText}>Remover minhas preferências</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loader: { marginTop: 32 },
  container: { padding: 16, paddingBottom: 48 },
  heading: { fontSize: 16, fontWeight: '600', marginTop: 20, marginBottom: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#999', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  chipOn: { backgroundColor: '#1f4e8c', borderColor: '#1f4e8c' },
  chipText: { color: '#333' },
  chipTextOn: { color: '#fff' },
  secondary: { borderWidth: 1.5, borderColor: '#1f4e8c', borderRadius: 8, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: '#1f4e8c', fontWeight: '600' },
  hint: { marginTop: 6, color: '#666' },
  message: { marginTop: 16, fontSize: 14 },
  ok: { color: '#1b7f3b' },
  error: { color: '#b00020' },
  primary: { marginTop: 24, backgroundColor: '#1f4e8c', borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.5 },
  link: { marginTop: 16, alignItems: 'center' },
  linkText: { color: '#b00020' },
});
