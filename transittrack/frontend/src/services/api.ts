const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000';

export interface UserProfile {
  id: string;
  email: string;
  full_name?: string | null;
  role: 'owner' | 'manager' | 'staff';
  restaurant_id?: string | null;
}

export interface AuthSession {
  access_token: string;
  refresh_token?: string | null;
  token_type: string;
  user: UserProfile;
}

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<ApiEnvelope<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Unable to reach the server. Please check your connection.');
  }

  const body = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

  if (!response.ok || !body?.success) {
    const message =
      body?.error?.message ?? 'Something went wrong. Please try again.';
    throw new Error(message);
  }

  return body;
}
