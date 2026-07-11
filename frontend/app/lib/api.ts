// const API_URL = "http://192.168.1.19:8080";
const API_URL = "http://localhost:8080";
// const API_URL = "http://10.51.8.198:8080";

export type SignupRequest = {
  email: string;
  full_name: string;
  otp: string;
  password: string;
  role: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export interface LoginResponse {
  access_token: string;
  created_at: string;
  email: string;
  full_name: string;
  id: string;
  is_verified: boolean;
  role: string;
  updated_at: string;
}

export async function sendOTP(email: string) {
  const response = await fetch(`${API_URL}/auth/signup/init`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to send OTP");
  }

  return data;
}

export async function createUser(body: SignupRequest) {
  const response = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Signup failed");
  }

  return data;
}

export async function loginUser(
  body: LoginRequest
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
}