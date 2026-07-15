import { useState, useEffect } from 'react';
import type { BusinessOwner, UserItem, DashboardStats } from '../types';

export function useAdminData() {
  const [businesses, setBusinesses] = useState<BusinessOwner[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDynamicData = async () => {
    try {
      // Typically the API is running on localhost:8000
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
      // bizDetailsRes is a paginated response: { items: [...], total, has_next, ... }
      const backendBizDetails: any[] = bizDetailsRes?.items || bizDetailsRes?.body?.items || [];

      // Map backend Users to Frontend UserItem
      const mappedUsers: UserItem[] = backendUsers.map((u: any) => ({
        id: u.id,
        name: u.full_name,
        email: u.email,
        role: u.role === 'BUSINESS_OWNER' ? 'Business Owner' : (u.role === 'ADMIN' ? 'Admin' : 'Customer'),
        status: u.is_verified ? 'Active' : 'Suspended',
        totalRentals: 0, // Mocked since rentals API is absent
        dateJoined: new Date(u.created_at).toLocaleDateString()
      }));

      // Map backend BizOwners to Frontend BusinessOwner
      const mappedBusinesses: BusinessOwner[] = backendBizOwners.map((bo: any) => {
        // Find corresponding user
        const u = backendUsers.find((x: any) => x.id === bo.user_id) || {} as any;
        // Find corresponding business details (owner_id matches bo.id which is the business_owner_detail id)
        const bd = backendBizDetails.find((x: any) => x.owner_id === bo.id) || {} as any;
        // bd.address is an object {province, district, local_body, ward_no, tole, ...}
        const addr = bd.address;
        const location = addr
          ? [addr.tole, addr.local_body, addr.district].filter(Boolean).join(', ')
          : (bo.address || 'Unknown');

        return {
          id: bo.id,
          name: `${bo.first_name} ${bo.last_name}`,
          firstName: bo.first_name,
          middleName: bo.middle_name,
          lastName: bo.last_name,
          businessName: bd.business_name || 'Pending Business Info',
          email: u.email || 'unknown@example.com',
          phone: bo.contact_number1 || '',
          contactNumber2: bo.contact_number2,
          registrationNumber: bd.registration_number || 'N/A',
          panNumber: bd.pan_number || 'N/A',
          panPhoto: bd.pan_photo || '',
          registrationPhoto: bd.registration_photo || '',
          address: bo.address || 'Unknown',
          citizenshipFront: bo.citizenship_front,
          citizenshipBack: bo.citizenship_back,
          businessPhoto: bd.business_photo || '',
          status: (bd.kyc_status === 'APPROVED' ? 'Approved' : bd.kyc_status === 'REJECTED' ? 'Rejected' : 'Pending') as 'Pending' | 'Approved' | 'Rejected',
          kycStatus: bd.kyc_status || 'PENDING',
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
    fetchDynamicData();
  }, []);

  const stats: DashboardStats = {
    totalUsers: users.length,
    activeBusinesses: businesses.filter(b => b.status === 'Approved').length,
    pendingApprovals: businesses.filter(b => b.status === 'Pending').length,
    totalRentals: 0,
    revenue: 0,
  };

  const pendingBusinesses = businesses.filter(b => b.status === 'Pending');

  const approveBusiness = (id: string) => {
    setBusinesses(prev =>
      prev.map(biz => (biz.id === id ? { ...biz, status: 'Approved' as const } : biz))
    );
  };

  const rejectBusiness = (id: string) => {
    setBusinesses(prev =>
      prev.map(biz => (biz.id === id ? { ...biz, status: 'Rejected' as const } : biz))
    );
  };

  const toggleUserStatus = (id: string) => {
    setUsers(prev =>
      prev.map(user =>
        user.id === id
          ? { ...user, status: user.status === 'Active' ? 'Suspended' as const : 'Active' as const }
          : user
      )
    );
  };

  return {
    businesses,
    users,
    stats,
    pendingBusinesses,
    approveBusiness,
    rejectBusiness,
    toggleUserStatus,
  };
}
