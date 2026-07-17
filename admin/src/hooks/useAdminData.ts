import { useState, useEffect } from 'react';
import type { BusinessOwner, UserItem, DashboardStats } from '../types';

export function useAdminData(isAuthenticated: boolean = true) {
  const [businesses, setBusinesses] = useState<BusinessOwner[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDynamicData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

      const [usersRes, bizOwnersRes, bizDetailsRes] = await Promise.all([
        fetch(`${BASE_URL}/users`, { headers }).then(res => res.json()),
        fetch(`${BASE_URL}/business-owners/details`, { headers }).then(res => res.json()),
        fetch(`${BASE_URL}/business-details?page=1&limit=1000`, { headers }).then(res => res.json())
      ]);

      const backendUsers = Array.isArray(usersRes) ? usersRes : (usersRes?.body || []);
      const backendBizOwners = Array.isArray(bizOwnersRes) ? bizOwnersRes : (bizOwnersRes?.body || []);
      const backendBizDetails: any[] = bizDetailsRes?.items || bizDetailsRes?.body?.items || [];

      const mappedUsers: UserItem[] = backendUsers.map((u: any) => ({
        id: u.id,
        name: u.full_name,
        email: u.email,
        role: u.role === 'BUSINESS_OWNER' ? 'Business Owner' : (u.role === 'ADMIN' ? 'Admin' : 'Customer'),
        status: u.is_verified ? 'Active' : 'Suspended',
        totalRentals: 0,
        dateJoined: new Date(u.created_at).toLocaleDateString()
      }));

      const mappedBusinesses: BusinessOwner[] = backendBizOwners.map((bo: any) => {
        const u = backendUsers.find((x: any) => x.id === bo.user_id) || {} as any;
        const bd = backendBizDetails.find((x: any) => x.owner_id === bo.id);

        const location = bd?.address
          ? [bd.address.tole, bd.address.local_body, bd.address.district].filter(Boolean).join(', ')
          : (bo.address || 'Unknown');

        return {
          id: bo.id,
          businessDetailId: bd?.id || '',
          name: `${bo.first_name} ${bo.last_name}`,
          firstName: bo.first_name,
          middleName: bo.middle_name,
          lastName: bo.last_name,
          businessName: bd?.business_name || 'Pending Business Info',
          email: u.email || 'unknown@example.com',
          phone: bo.contact_number1 || '',
          contactNumber2: bo.contact_number2,
          registrationNumber: bd?.registration_number || 'N/A',
          panNumber: bd?.pan_number || 'N/A',
          panPhoto: bd?.pan_photo || '',
          registrationPhoto: bd?.registration_photo || '',
          address: bo.address || 'Unknown',
          citizenshipFront: bo.citizenship_front,
          citizenshipBack: bo.citizenship_back,
          businessPhoto: bd?.business_photo || '',
          status: (bd?.kyc_status === 'APPROVED' ? 'Approved' : bd?.kyc_status === 'REJECTED' ? 'Rejected' : 'Pending') as 'Pending' | 'Approved' | 'Rejected',
          kycStatus: bd?.kyc_status || 'PENDING',
          dateRegistered: new Date(bo.created_at).toLocaleDateString(),
          fleetSize: 0,
          documentName: 'Documents',
          location
        };
      });

      setUsers(mappedUsers);
      setBusinesses(mappedBusinesses);
    } catch (err) {
      console.error("Failed to fetch admin data dynamically from backend:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchDynamicData();
    }
  }, [isAuthenticated]);

  const stats: DashboardStats = {
    totalUsers: users.length,
    activeBusinesses: businesses.filter(b => b.status === 'Approved').length,
    pendingApprovals: businesses.filter(b => b.status === 'Pending').length,
    totalRentals: 0,
    revenue: 0,
  };

  const pendingBusinesses = businesses.filter(b => b.status === 'Pending');

  return {
    businesses,
    users,
    stats,
    pendingBusinesses,
    loading,
    refetch: fetchDynamicData,
  };
}