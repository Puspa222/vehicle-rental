export interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse extends User {
  access_token: string;
}



export interface Address {
  id?: string;
  district: string;
  latitude: number;
  longitude: number;
  local_body: string;
  province: string;
  tole: string;
  ward_no: string;
  zip_code: string;
}

export interface BusinessDetail {
  id?: string;
  owner_id?: string;
  business_name: string;
  business_photo?: string;
  pan_number: string;
  registration_number: string;
  address: Address;
  details_completed: boolean;
  kyc_status: string;
}

export interface Me{
  business_details?: BusinessDetail;
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface BusinessOwnerDetail {
  id?: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  address: string;
  contact_number1: string;
  contact_number2?: string;
  citizenship_front: string;
  citizenship_back: string;
  created_at?: string;
  updated_at?: string;
}

export interface Vehicle {
  id: string;
  type: string;
  fuel_type: string;
  photos: string[];
  total_number: number;
  available_number: number;
  company: string;
  model: string;
  pricing_type: string;
  amount: number;
  note?: string;
  business_id?: string;
}

export interface VehicleCreateDTO {
  type: string;
  fuel_type: string;
  photos: string[];
  total_number: number;
  available_number: number;
  company: string;
  model: string;
  pricing_type: string;
  amount: number;
  note?: string;
}

export interface Province {
  province_id: string;
  english_name: string;
  nepali_name: string;
}

export interface District {
  district_id: string;
  province_id: string;
  english_name: string;
  nepali_name: string;
}

export interface LocalBody {
  localbody_id: string;
  district_id: string;
  english_name: string;
  nepali_name: string;
}

export interface PaginatedVehicles {
  total: number;
  items: Vehicle[];
  has_next: boolean;
}

export const VEHICLE_TYPES = ['Car', 'Motorcycle', 'Van', 'Bus', 'Truck', 'Bicycle', 'Scooter', 'Jeep'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid', 'CNG'];
export const PRICING_TYPES = ['Hourly', 'Daily', 'Weekly', 'Monthly'];
