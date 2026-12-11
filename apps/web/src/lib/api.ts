/**
 * Backend API bilan yagona aloqa nuqtasi (services/api).
 * Barcha so'rovlar shu yerdan o'tadi: token, xato formati va timeout bir joyda.
 */

const RAW_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

/** Oxiridagi `/` olib tashlangan manzil; bo'sh bo'lsa API sozlanmagan. */
export const API_URL = RAW_URL.replace(/\/+$/, '');

/** API manzili berilganmi — UI'da demo/server holatini ko'rsatish uchun. */
export const apiAvailable = API_URL.length > 0;

const TOKEN_KEY = 'mirbozor.token';

// Token sahifa yangilanganda yo'qolmasligi uchun localStorage'da saqlanadi.
let authToken: string | null = (() => {
  try {
    return sessionStorage.getItem(TOKEN_KEY) ?? localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
})();

export function getToken(): string | null {
  return authToken;
}

export function setToken(token: string | null, remember = true): void {
  authToken = token;
  try {
    if (token && remember) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Persistent storage may be unavailable.
  }
  try {
    if (token && !remember) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // private mode / storage to'la — token faqat xotirada qoladi
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** false bo'lsa Authorization header yuborilmaydi (login/register). */
  auth?: boolean;
  timeoutMs?: number;
}

function parseJson(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, timeoutMs = 8000 } = options;

  if (!apiAvailable) {
    throw new ApiError(0, "API manzili sozlanmagan — VITE_API_URL ni tekshiring");
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth && authToken) headers.Authorization = `Bearer ${authToken}`;

    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });

    const data = parseJson(await response.text());

    if (!response.ok) {
      const message =
        data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
          ? data.error
          : `API xatosi: ${response.status}`;
      throw new ApiError(response.status, message);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(0, 'API javob bermadi — vaqt tugadi');
    }
    throw new ApiError(0, error instanceof Error ? error.message : "API ga ulanib bo'lmadi");
  } finally {
    window.clearTimeout(timer);
  }
}
