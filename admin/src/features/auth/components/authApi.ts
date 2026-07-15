const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  id: string;
  email: string;
  full_name: string;
  is_verified: boolean;
  role: string;
  created_at: string;
  updated_at: string;
  access_token: string;
}

export async function loginRequest(payload: LoginPayload): Promise<LoginResponse> {
  const res = await fetch(`${BASE_URL}/admin-login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = 'Invalid email or password';
    try {
      const data = await res.json();
      message = data.message || message;
    } catch {
      // response wasn't JSON, fall back to default message
    }
    throw new Error(message);
  }

  return res.json();
}