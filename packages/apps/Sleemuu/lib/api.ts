import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { mockDashboardData, mockTodos } from './mockData';

const BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  (Constants.expoConfig?.extra?.API_URL as string | undefined) ??
  'https://sleemuu_api.ken20051205.workers.dev';
const TOKEN_KEY = 'sleemuu_token';

export async function setToken(token: string) {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function getToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function clearToken() {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE_URL}/v1${path}`, { ...init, headers });
  const json = await res.json();
  if (!res.ok || json?.success === false) {
    const message = json?.error?.message ?? `HTTP ${res.status}`;
    throw new Error(message);
  }
  return json as T;
}

export type AppleSignInResponse = { success: true; data: { token: string } };
export async function signInWithApple(identityToken: string, fullName?: { givenName?: string; familyName?: string }) {
  const res = await request<AppleSignInResponse>('/auth/apple/signin', {
    method: 'POST',
    body: JSON.stringify({ identityToken, fullName }),
  });
  await setToken(res.data.token);
  return res.data.token;
}

export type AffectionResponse = { success: true; data: { affection: number } };
export async function getAffection() {
  const res = await request<AffectionResponse>('/avatars/affection');
  return res.data.affection;
}

export async function updateAffection(input: { delta?: number; set?: number }) {
  const res = await request<AffectionResponse>('/avatars/affection', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  return res.data.affection;
}

// 睡眠記録関連の型定義
export interface SleepRecord {
  id: string;
  start_intent_at: string | null;
  phone_locked_at: string | null;
  phone_unlocked_at: string | null;
  end_intent_at: string | null;
  healthkit_data: {
    in_bed_start: string | null;
    in_bed_end: string | null;
    deep_sleep_minutes: number | null;
    rem_sleep_minutes: number | null;
  };
  created_at: string;
  updated_at: string;
}

export interface DashboardResponse {
  last_sleep_record: SleepRecord | null;
  avatar: {
    condition: 'genki' | 'nemui';
    affinity_score: number;
  };
  team_summary: {
    id: string;
    name: string;
    members: Array<{
      user_id: string;
      name: string;
      sleep_duration_minutes: number | null;
      cycle_deviation_percent: number | null;
      sleep_status: 'awake' | 'sleeping' | null;
      affinity_contribution: number | null;
    }>;
  } | null;
}

export interface SleepSessionStartRequest {
  start_intent_at: string;
}

export interface SleepSessionStartResponse {
  record_id: string;
}

export interface SleepSessionFinishRequest {
  phone_locked_at?: string | null;
  phone_unlocked_at?: string | null;
  end_intent_at?: string | null;
  healthkit_data?: {
    in_bed_start?: string | null;
    in_bed_end?: string | null;
    deep_sleep_minutes?: number | null;
    rem_sleep_minutes?: number | null;
  };
}

// TODOマスター型
export interface TodoMasterItem {
  id: string;
  title: string;
  description: string | null;
  estimated_time_minutes: number | null;
  sort_order: number;
  created_at: string;
}

// API関数
export async function getDashboard(): Promise<DashboardResponse> {
  try {
    const res = await request<DashboardResponse>('/dashboard');
    return res;
  } catch (error) {
    console.warn('API request failed, using mock data:', error);
    return mockDashboardData as DashboardResponse;
  }
}

export async function getTodos(): Promise<TodoMasterItem[]> {
  try {
    const res = await request<TodoMasterItem[]>('/todos');
    return res;
  } catch (error) {
    console.warn('API request failed, using mock todos:', error);
    return mockTodos as unknown as TodoMasterItem[];
  }
}

export async function startSleepSession(data: SleepSessionStartRequest): Promise<SleepSessionStartResponse> {
  const res = await request<SleepSessionStartResponse>('/sleep-records', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res;
}

export async function finishSleepRecord(recordId: string, data: SleepSessionFinishRequest): Promise<{ message: string }> {
  const res = await request<{ message: string }>(`/sleep-records/${recordId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return res;
}

// ヘルパー
export function calculateSleepDuration(sleepRecord: SleepRecord): number | null {
  if (!sleepRecord.healthkit_data.in_bed_start || !sleepRecord.healthkit_data.in_bed_end) {
    return null;
  }
  const start = new Date(sleepRecord.healthkit_data.in_bed_start);
  const end = new Date(sleepRecord.healthkit_data.in_bed_end);
  const durationMs = end.getTime() - start.getTime();
  return Math.round(durationMs / (1000 * 60));
}

export function calculateSleepQuality(sleepRecord: SleepRecord): number | null {
  if (!sleepRecord.healthkit_data.deep_sleep_minutes || !sleepRecord.healthkit_data.rem_sleep_minutes) {
    return null;
  }
  const totalSleep = calculateSleepDuration(sleepRecord);
  if (!totalSleep) return null;
  const deepSleepPercent = (sleepRecord.healthkit_data.deep_sleep_minutes / totalSleep) * 100;
  const remSleepPercent = (sleepRecord.healthkit_data.rem_sleep_minutes / totalSleep) * 100;
  const qualityScore = Math.min(100, Math.max(0, (deepSleepPercent * 0.4) + (remSleepPercent * 0.6) + 20));
  return Math.round(qualityScore);
}

export function formatTime(dateString: string | null): string | null {
  if (!dateString) return null;
  const date = new Date(dateString);
  return date.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function formatSleepDuration(minutes: number | null): string | null {
  if (minutes === null) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}


