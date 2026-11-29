export type Occurrence = {
  id: string;
  type: string;
  status: string;
  description?: string;
  followedAt?: string;
};

export type NotificationItem = {
  id: string;
  occurrenceId: string;
  kind: 'status' | 'new';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export type NotificationPreferences = {
  types: string[];
  center: { lat: number; lng: number };
  radiusKm: number;
};

// Mantenha os `value` iguais aos tipos usados pelo módulo de ocorrências (Pessoa 2 / admin).
export const OCCURRENCE_TYPES = [
  { value: 'dano_patrimonio', label: 'Danos ao patrimônio público' },
  { value: 'acidente_transito', label: 'Acidente de trânsito' },
  { value: 'infraestrutura', label: 'Problemas de infraestrutura' },
  { value: 'acessibilidade', label: 'Acessibilidade' },
  { value: 'limpeza_meio_ambiente', label: 'Limpeza urbana e meio ambiente' },
  { value: 'incendio', label: 'Incêndio' },
];

export const STATUS_LABEL: Record<string, string> = {
  aberta: 'Aberta',
  em_andamento: 'Em andamento',
  'em andamento': 'Em andamento',
  resolvido: 'Resolvida',
  resolvida: 'Resolvida',
};

export function typeLabel(value: string): string {
  return OCCURRENCE_TYPES.find((t) => t.value === value)?.label ?? value;
}
