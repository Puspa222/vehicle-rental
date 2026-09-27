import { BASE_URL, request, RESOURCE } from '../../../lib/apiClient';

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
  return request<LoginResponse>('POST', '/admin-login', {
    body: payload,
    resourceId: RESOURCE.USER,
    authenticated: false,
  });
}