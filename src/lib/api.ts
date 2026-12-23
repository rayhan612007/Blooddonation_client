import type { AuthUser } from '@/types/auth';
import { authClient } from '@/app/lib/auth-client';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export const JWT_STORAGE_KEY = 'bd_blood_jwt';
export const USER_STORAGE_KEY = 'bd_blood_user';

let apiToken: string | null = null;
let legacyTokenCleared = false;

function clearLegacyToken(): void {
  if (typeof window !== 'undefined' && !legacyTokenCleared) {
    localStorage.removeItem(JWT_STORAGE_KEY);
    legacyTokenCleared = true;
  }
}

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export function getApiErrorMessage(error: unknown, fallback = 'Request failed'): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  clearLegacyToken();
  return apiToken;
}

export function setStoredToken(token: string | null) {
  if (typeof window === 'undefined') return;
  clearLegacyToken();
  apiToken = token;
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (
      typeof parsed.id === 'string' &&
      typeof parsed.email === 'string' &&
      typeof parsed.name === 'string' &&
      (parsed.role === 'donor' || parsed.role === 'volunteer' || parsed.role === 'admin') &&
      (parsed.status === 'active' || parsed.status === 'blocked')
    ) {
      return parsed as AuthUser;
    }
  } catch {
    return null;
  }
  return null;
}

export function setStoredUser(user: AuthUser | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

interface ApiOptions extends RequestInit {
  token?: string | null;
  skipAuth?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: ApiOptions = {}
): Promise<T> {
  const { token, skipAuth, headers, ...rest } = options;
  const resolvedToken = skipAuth ? null : (token ?? getStoredToken());

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(headers as Record<string, string>),
  };

  if (resolvedToken) {
    requestHeaders.Authorization = `Bearer ${resolvedToken.replace(/^Bearer\s+/i, '')}`;
  }

  const sendRequest = (tokenToUse: string | null) => {
    const headersWithAuth = { ...requestHeaders };
    if (tokenToUse) {
      headersWithAuth.Authorization = `Bearer ${tokenToUse.replace(/^Bearer\s+/i, '')}`;
    } else {
      delete headersWithAuth.Authorization;
    }

    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...rest,
      headers: headersWithAuth,
      credentials: 'include',
    });
  };

  let response = await sendRequest(resolvedToken);
  if (response.status === 401 && !skipAuth) {
    const tokenResult = await authClient.token();
    const refreshedToken = tokenResult.data?.token;
    if (refreshedToken) {
      setStoredToken(refreshedToken);
      response = await sendRequest(refreshedToken);
    } else {
      setStoredToken(null);
      throw new ApiError(
        tokenResult.error?.message || 'Unable to refresh authentication token',
        response.status
      );
    }
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload?.success === false) {
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors
    );
  }

  return payload.data as T;
}
