import AsyncStorage from '@react-native-async-storage/async-storage';
import type {
  LoginResponse,
  User,
  BusinessDetail,
  BusinessOwnerDetail,
  Vehicle,
  VehicleCreateDTO,
  PaginatedVehicles,
  Province,
  District,
  LocalBody,
} from './types';

export const API_URL = process.env['EXPO_PUBLIC_API_URL'] || 'http://localhost:8080';
export const TOKEN_KEY = 'sarathi_access_token';

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  authenticated = false,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, application/problem+json',
  };

  if (authenticated) {
    const token = await getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = err.message || err.error || err.title || message;
    } catch {}
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    initSignup: (email: string) =>
      request<{ message: string }>('POST', '/auth/signup/init', { email }),

    createUser: (data: {
      email: string;
      full_name: string;
      otp: string;
      password: string;
      role: string;
    }) => request<{ id: string; message: string }>('POST', '/users', data),

    login: (email: string, password: string) =>
      request<LoginResponse>('POST', '/login', { email, password }),

    logout: () =>
      request<{ message: string }>('POST', '/logout', undefined, true),

    getUser: (id: string) =>
      request<User>('GET', `/users/${id}`, undefined, true),
  },

 businessApi : {
  getById: (id: string) =>
    request<BusinessDetail>(
      'GET',
      `/business-details/${id}`,
      undefined,
      true,
    ),
},

  business: {
    getMe: () =>
      request<BusinessDetail>('GET', '/business-details/me', undefined, true),

    getById: (id: string) =>
      request<BusinessDetail>('GET', `/business-details/${id}`),

    create: (data: {
      business_name: string;
      pan_number: string;
      registration_number: string;
      business_photo?: string;
      address: {
        district: string;
        latitude: number;
        longitude: number;
        local_body: string;
        province: string;
        tole: string;
        ward_no: string;
        zip_code: string;
      };
    }) => request<BusinessDetail>('POST', '/business-details', data, true),
  },

  owner: {
    getMe: () =>
      request<BusinessOwnerDetail>(
        'GET',
        '/business-owners/details/me',
        undefined,
        true,
      ),

    create: (data: {
      first_name: string;
      last_name: string;
      middle_name?: string;
      address: string;
      contact_number1: string;
      contact_number2?: string;
      citizenship_front: string;
      citizenship_back: string;
    }) =>
      request<BusinessOwnerDetail>(
        'POST',
        '/business-owners/details',
        data,
        true,
      ),

    update: (data: {
      first_name: string;
      last_name: string;
      middle_name?: string;
      address: string;
      contact_number1: string;
      contact_number2?: string;
      citizenship_front: string;
      citizenship_back: string;
    }) =>
      request<BusinessOwnerDetail>(
        'PUT',
        '/business-owners/details',
        data,
        true,
      ),
  },

  vehicles: {
    list: (params?: Record<string, string>) => {
      const qs = params
        ? '?' + new URLSearchParams(params).toString()
        : '';
      return request<PaginatedVehicles>('GET', `/vehicles${qs}`);
    },

    getById: (id: string) =>
      request<Vehicle>('GET', `/vehicles/${id}`),

    create: (data: VehicleCreateDTO) =>
      request<Vehicle>('POST', '/vehicles', data, true),

    update: (id: string, data: Partial<VehicleCreateDTO>) =>
      request<Vehicle>('PUT', `/vehicles/${id}`, data, true),
  },

  location: {
    provinces: () =>
      request<{ items: Province[] }>('GET', '/location/provinces'),

    districts: (provinceId: string) =>
      request<{ items: District[] }>(
        'GET',
        `/location/districts/${provinceId}`,
      ),

    localBodies: (districtId: string) =>
      request<{ items: LocalBody[] }>(
        'GET',
        `/location/localbodies/${districtId}`,
      ),
  },
};

// Cloudinary upload helper
export async function uploadToCloudinary(uri: string): Promise<string> {
  const cloudName = process.env['EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME'] || '';
  const uploadPreset =
    process.env['EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET'] || '';

  if (!cloudName || !uploadPreset) {
    throw new Error(
      'Cloudinary not configured. Set EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME and EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET.',
    );
  }

  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'image/jpeg',
    name: 'upload.jpg',
  } as unknown as Blob);
  formData.append('upload_preset', uploadPreset);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: 'POST', body: formData },
  );

  if (!response.ok) throw new Error('Image upload failed');
  const data = (await response.json()) as { secure_url: string };
  return data.secure_url;
}
