const API_URL = "http://localhost:8080";
// Example:
// const API_URL = "http://192.168.1.100:8080";

export type SignupInitRequest = {
  email: string;
};

export type SignupRequest = {
  email: string;
  full_name: string;
  otp: string;
  password: string;
};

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