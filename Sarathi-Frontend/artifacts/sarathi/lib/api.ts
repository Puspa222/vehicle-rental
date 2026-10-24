import AsyncStorage from '@react-native-async-storage/async-storage';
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
  authenticated = true,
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
      `/users/${id}`,
      undefined,
      true,
    ),
},

whoAmI:{
  getMe:()=>
    request<Me>(
      'GET',
      '/who-am-i',
      undefined,
      true,
    ),
},

  business: {
    getMe: () =>
      request<BusinessDetail>('GET', '/business-details/me', undefined, true),

    

    getById: (id: string) =>
      request<BusinessDetail>('GET', `/business-details/${id}`),

       list: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedBusinessDetails>('GET', `/business-details${qs}`);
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

    updateAvailability: (id: string, available_number: number) =>
      request<Vehicle>(
        'PATCH',
        `/vehicles/${id}/available-number`,
        { available_number },
        true,
      ),
  },

   bookings: {
    create: (data: BookingCreateDTO) =>
      request<BookingCreateResponseDTO>('POST', '/bookings', data, true),

    verifyPayment: (pidx: string) =>
      request<PaymentVerifyResponseDTO>('POST', '/bookings/verify-payment', { pidx }, true),

    getMyBookings: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedBookings>('GET', `/bookings${qs}`, undefined, true);
    },

    getBusinessBookings: (params?: Record<string, string>) => {
      const qs = params ? '?' + new URLSearchParams(params).toString() : '';
      return request<PaginatedBookings>('GET', `/business/bookings${qs}`, undefined, true);
    },

    getBookingCount: () => {
      return request<BookingCount>('GET', '/business/bookings/count', undefined, true);
    },

    updateStatus: (id: string, status: string) =>
      request<Booking>('PATCH', `/bookings/${id}/status`, { booking_status: status }, true),

       updateBusinessStatus: (id: string, status: string) =>
      request<Booking>('PATCH', `/business/bookings/${id}/status`, { booking_status: status }, true),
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

  reviews: {
    getByBusinessId: (businessId: string, page = 1, limit = 10) =>
      request<BusinessReviewsResponseDTO>(
        'GET',
        `/businesses/${businessId}/reviews?limit=${limit}&page=${page}`,
        undefined,
        true,
      ),

    create: (businessId: string, data: CreateReviewDTO) =>
      request<{ message: string }>(
        'POST',
        `/businesses/${businessId}/reviews`,
        data,
        true,
      ),

    update: (reviewId: string, data: UpdateReviewDTO) =>
      request<{ message: string }>(
        'PUT',
        `/reviews/${reviewId}`,
        data,
        true,
      ),

    delete: (reviewId: string) =>
      request<{ message: string }>(
        'DELETE',
        `/reviews/${reviewId}`,
        undefined,
        true,
      ),
  },
};

export async function uploadToCloudinary(uri: string): Promise<string> {
  try {
    let fileData: string | Blob;
    let fileName = 'upload.jpg';
    let mimeType = 'image/jpeg';
    
    // Handle blob URLs (web) - convert to base64
    if (uri.startsWith('blob:')) {
      const response = await fetch(uri);
      const blob = await response.blob();
      mimeType = blob.type || 'image/jpeg';
      
      // Convert blob to base64
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve, reject) => {
        reader.onload = () => {
          const result = reader.result as string;
          // Extract base64 data (remove data URL prefix)
          const base64Data = result.split(',')[1];
          resolve(base64Data);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      
      // Send as data URL format
      fileData = `data:${mimeType};base64,${base64}`;
    } else {
      // For native, use the uri directly
      fileData = {
        uri: uri,
        name: fileName,
        type: mimeType,
      } as any;
    }

    const formData = new FormData();
    
    if (typeof fileData === 'string') {
      // For base64 string (web)
      formData.append('file', fileData);
    } else {
      // For native file object
      formData.append('file', fileData);
    }
    
    formData.append('upload_preset', 'sarathi');

    console.log('Uploading to Cloudinary...');

    const response = await fetch(
      'https://api.cloudinary.com/v1_1/hg3frgnw/image/upload',
      {
        method: 'POST',
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('Cloudinary error:', data);
      throw new Error(data.error?.message || 'Upload failed');
    }

    console.log('Upload successful:', data.secure_url);
    return data.secure_url;
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
}