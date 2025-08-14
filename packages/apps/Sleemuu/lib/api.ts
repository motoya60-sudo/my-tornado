import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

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
  const res = await fetch(`${BASE_URL}${path}`, { ...init, headers });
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


