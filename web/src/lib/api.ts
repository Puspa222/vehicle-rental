import type {
  LoginResponse,
  User,
  BusinessDetail,
  BusinessOwnerDetail,
  Vehicle,
  VehicleCreateDTO,
  PaginatedVehicles,
  PaginatedBusinessDetails,
  Province,
  District,
  Me,
  LocalBody,
  Booking,
  BookingCreateDTO,
  BookingCreateResponseDTO,
  PaymentVerifyResponseDTO,
  PaginatedBookings,
  BookingCount,
  BusinessReviewsResponseDTO,
  CreateReviewDTO,
  UpdateReviewDTO,
} from './types';

import { useAuthStore } from '@/stores/authStore';

export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/+$/, '');

/**
 * Obfuscated resource keys — must match ResourceMap in
 * backend/middlewares/authorization.go
 */
export const RESOURCE = {
  BOOKING: 'bk_99x',
  VEHICLE: 'vh_88y',
  BUSINESS: 'bd_77z',
  OWNER: 'bo_66a',
  REVIEW: 'rv_55b',
  USER: 'us_44c',
  AI_SUMMARY: 'as_33d',
  LOCATION: 'lc_22e',
} as const;

type ResourceKey = typeof RESOURCE[keyof typeof RESOURCE];

let refreshPromise: Promise<{ access_token: string }> | null = null;

export function extractErrorMessage(err: any, fallback: string): string {
  let raw: string | undefined = undefined;

  if (typeof err === 'string' && err.trim()) {
    raw = err;
  } else if (err && typeof err === 'object') {
    if (typeof err.detail === 'string' && err.detail.trim()) {
      raw = err.detail;
    } else if (
      Array.isArray(err.errors) &&
      err.errors.length > 0 &&
      typeof err.errors[0]?.message === 'string' &&
      err.errors[0].message.trim()
    ) {
      raw = err.errors[0].message;
    } else if (typeof err.message === 'string' && err.message.trim()) {
      raw = err.message;
    } else if (typeof err.error === 'string' && err.error.trim()) {
      raw = err.error;
    } else if (typeof err.title === 'string' && err.title.trim()) {
      raw = err.title;
    }
  }

  if (!raw) return fallback;

  const cleaned = raw.replace(/^[A-Z\s_]+:\s*/, '').trim();
  if (!cleaned) return raw;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  authenticated = true,
  resourceId?: ResourceKey,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, application/problem+json',
  };

  if (authenticated) {
    const token = useAuthStore.getState().token;
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  if (resourceId) {
    headers['x-resource-id'] = resourceId;
  }

  let res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: 'include',
  });

  if (res.status === 401 && authenticated && path !== '/refresh-token') {
    if (!refreshPromise) {
      refreshPromise = api.auth.refreshToken().then((data) => {
        const user = useAuthStore.getState().user;
        if (user) {
          useAuthStore.getState().login(user, data.access_token);
        }
        return data;
      }).finally(() => {
        refreshPromise = null;
      });
    }

    try {
      const data = await refreshPromise;
      headers['Authorization'] = `Bearer ${data.access_token}`;
      res = await fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        credentials: 'include',
      });
    } catch (err) {
      useAuthStore.getState().logout();
      throw new Error('Session expired. Please log in again.');
    }
  }

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const err = await res.json();
      message = extractErrorMessage(err, message);
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    initSignup: (email: string) =>
      request<{ message: string }>('POST', '/auth/signup/init', { email }, false, RESOURCE.USER),

    createUser: (data: {
      email: string;
      full_name: string;
      otp: string;
      password: string;
      role: string;
    }) => request<{ id: string; message: string }>('POST', '/users', data, false, RESOURCE.USER),

    login: (email: string, password: string) =>
      request<LoginResponse>('POST', '/login', { email, password }, false, RESOURCE.USER),

    logout: () => request<{ message: string }>('POST', '/logout', undefined, true, RESOURCE.USER),

    refreshToken: () =>
      request<{ access_token: string }>('POST', '/refresh-token', undefined, false, RESOURCE.USER),

    getUser: (id: string) =>
      request<User>('GET', `/users/${id}`, undefined, true, RESOURCE.USER),

    googleCallback: (code: string, state?: string) => {
      const params = new URLSearchParams({ code });
      if (state) params.append('state', state);
      return request<LoginResponse>('GET', `/auth/google/callback?${params.toString()}`, undefined, false);
    },

    getGoogleAuthUrl: (role?: string) => {
      const base = `${API_URL}/auth/google`;
      if (!role) return base;
      const url = new URL(base);
      url.searchParams.set('role', role);
      return url.toString();
    },
  },

  whoAmI: {
    getMe: () => request<Me>('GET', '/who-am-i', undefined, true, RESOURCE.USER),
  },

  business: {
    getMe: () =>
      request<BusinessDetail>('GET', '/business-details/me', undefined, true, RESOURCE.BUSINESS),

    getById: (id: string) =>
      request<BusinessDetail>('GET', `/business-details/${id}`, undefined, true, RESOURCE.BUSINESS),

    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedBusinessDetails>('GET', `/business-details${qs}`, undefined, true, RESOURCE.BUSINESS);
    },

    create: (data: {
      business_name: string;
      pan_number: string;
      pan_photo: string;
      registration_photo: string;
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
        location_url: string;
      };
    }) => request<BusinessDetail>('POST', '/business-details', data, true, RESOURCE.BUSINESS),
  },

  owner: {
    getMe: () =>
      request<BusinessOwnerDetail>('GET', '/business-owners/details/me', undefined, true, RESOURCE.OWNER),

    create: (data: {
      first_name: string;
      last_name: string;
      middle_name?: string;
      address: string;
      contact_number1: string;
      contact_number2?: string;
      citizenship_front: string;
      citizenship_back: string;
    }) => request<BusinessOwnerDetail>('POST', '/business-owners/details', data, true, RESOURCE.OWNER),

    update: (data: {
      first_name: string;
      last_name: string;
      middle_name?: string;
      address: string;
      contact_number1: string;
      contact_number2?: string;
      citizenship_front: string;
      citizenship_back: string;
    }) => request<BusinessOwnerDetail>('PUT', '/business-owners/details', data, true, RESOURCE.OWNER),
  },

  vehicles: {
    list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedVehicles>('GET', `/vehicles${qs}`, undefined, true, RESOURCE.VEHICLE);
    },

    getById: (id: string) =>
      request<Vehicle>('GET', `/vehicles/${id}`, undefined, true, RESOURCE.VEHICLE),

    create: (data: VehicleCreateDTO) =>
      request<Vehicle>('POST', '/vehicles', data, true, RESOURCE.VEHICLE),

    update: (id: string, data: Partial<VehicleCreateDTO>) =>
      request<Vehicle>('PUT', `/vehicles/${id}`, data, true, RESOURCE.VEHICLE),

    updateAvailability: (id: string, available_number: number) =>
      request<Vehicle>('PATCH', `/vehicles/${id}/available-number`, { available_number }, true, RESOURCE.VEHICLE),
  },

  bookings: {
    create: (data: BookingCreateDTO) =>
      request<BookingCreateResponseDTO>('POST', '/bookings', data, true, RESOURCE.BOOKING),

    verifyPayment: (pidx: string) =>
      request<PaymentVerifyResponseDTO>('POST', '/bookings/verify-payment', { pidx }, true, RESOURCE.BOOKING),

    getMyBookings: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedBookings>('GET', `/bookings${qs}`, undefined, true, RESOURCE.BOOKING);
    },

    getBusinessBookings: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedBookings>('GET', `/business/bookings${qs}`, undefined, true, RESOURCE.BOOKING);
    },

    getBookingCount: () =>
      request<BookingCount>('GET', '/business/bookings/count', undefined, true, RESOURCE.BOOKING),

    updateStatus: (id: string, status: string) =>
      request<Booking>('PATCH', `/bookings/${id}/status`, { booking_status: status }, true, RESOURCE.BOOKING),

    updateBusinessStatus: (id: string, status: string) =>
      request<Booking>(
        'PATCH',
        `/business/bookings/${id}/status`,
        { booking_status: status },
        true,
        RESOURCE.BOOKING,
      ),
  },

  location: {
    provinces: () =>
      request<{ items: Province[] }>('GET', '/location/provinces', undefined, false),

    districts: (provinceId: string) =>
      request<{ items: District[] }>('GET', `/location/districts/${provinceId}`, undefined, false),

    localBodies: (districtId: string) =>
      request<{ items: LocalBody[] }>('GET', `/location/localbodies/${districtId}`, undefined, false),
  },

  reviews: {
    getByBusinessId: (businessId: string, page = 1, limit = 10) =>
      request<BusinessReviewsResponseDTO>(
        'GET',
        `/businesses/${businessId}/reviews?limit=${limit}&page=${page}`,
        undefined,
        true,
        RESOURCE.REVIEW,
      ),

    create: (businessId: string, data: CreateReviewDTO) =>
      request<{ message: string }>('POST', `/businesses/${businessId}/reviews`, data, true, RESOURCE.REVIEW),

    update: (reviewId: string, data: UpdateReviewDTO) =>
      request<{ message: string }>('PUT', `/reviews/${reviewId}`, data, true, RESOURCE.REVIEW),

    delete: (reviewId: string) =>
      request<{ message: string }>('DELETE', `/reviews/${reviewId}`, undefined, true, RESOURCE.REVIEW),
  },
};
