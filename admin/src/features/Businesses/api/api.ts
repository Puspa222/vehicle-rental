import { BASE_URL, RESOURCE } from '../../../lib/apiClient';

// ── Query params ────────────────────────────────────────────────────────────
export interface BusinessDetailsParams {
  limit: number;               // required, >= 0
  page: number;                // required, >= 1
  business_name?: string;
  details_completed?: 'TRUE' | 'FALSE';
  district?: string;
  id?: string;
  kyc_status?: string;
  local_body?: string;
  order_by?: string;
  owner_id?: string;
  province?: string;
  sort?: 'asc' | 'desc';
}

// ── Response shapes ──────────────────────────────────────────────────────────
export interface BusinessAddress {
  district: string;
  id: string;
  latitude: number;
  local_body: string;
  longitude: number;
  province: string;
  tole: string;
  ward_no: string;
  zip_code: string;
}

export interface BusinessDetail {
  address: BusinessAddress;
  business_name: string;
  business_photo: string;
  details_completed: boolean;
  id: string;
  kyc_status: string;
  owner_id: string;
  pan_number: string;
  pan_photo: string;
  registration_number: string;
  registration_photo: string;
}

export interface PaginatedBusinessDetails {
  before_cursor: string;
  has_before: boolean;
  has_next: boolean;
  items: BusinessDetail[];
  next_cursor: string;
  total: number;
  total_negative: number;
  total_positive: number;
  unread_count: number;
}
export type UpdateBusinessStatusParams = {
  status: 'PENDING' | 'APPROVED' | 'REJECTED';

}
export async function getBusinessDetails(
  params: BusinessDetailsParams
): Promise<PaginatedBusinessDetails> {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });

  const token = localStorage.getItem('adminToken');

  const res = await fetch(`${BASE_URL}/business-details?${searchParams.toString()}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      'x-resource-id': RESOURCE.BUSINESS,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!res.ok) {
    let message = 'Failed to fetch business details';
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

export async function updateBusinessStatus(
  id: string,
  status: UpdateBusinessStatusParams['status']
) {
  const token = localStorage.getItem('adminToken');

  const res = await fetch(`${BASE_URL}/business-details/kyc/${id}`, {
    method: 'PATCH',
    headers: {
      Accept: 'application/json, application/problem+json',
      'Content-Type': 'application/json',
      'x-resource-id': RESOURCE.BUSINESS,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ status }),   // ← was { kyc_status: status }
  });

  if (!res.ok) {
    let message = 'Failed to update business status';
    try {
      const data = await res.json();
      message = data.message || message;
    } catch { }
    throw new Error(message);
  }

  return res.json();
}