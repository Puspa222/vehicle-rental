import { useState, useEffect } from 'react';
import type { BusinessOwner, UserItem, DashboardStats } from '../types';

export function useAdminData() {
  const [businesses, setBusinesses] = useState<BusinessOwner[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDynamicData = async () => {
    try {
      // Typically the API is running on localhost:8000
      const [usersRes, bizOwnersRes] = await Promise.all([
        fetch('http://localhost:8000/users').then(res => res.json()),
        fetch('http://localhost:8000/business-owners/details').then(res => res.json())
      ]);

      const backendUsers = usersRes?.body || [];
      const backendBizOwners = bizOwnersRes?.body || [];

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
        const u = backendUsers.find((x: any) => x.id === bo.user_id) || {};
        return {
          id: bo.id,
          name: `${bo.first_name} ${bo.last_name}`,
          firstName: bo.first_name,
          middleName: bo.middle_name,
          lastName: bo.last_name,
          businessName: 'Pending Business Info', // Fallback, no details endpoint yet
          email: u.email || 'unknown@example.com',
          phone: bo.contact_number_1 || '',
          contactNumber2: bo.contact_number_2,
          registrationNumber: 'N/A', // Mocked, no business_details endpoint yet
          panNumber: 'N/A',
          address: bo.address || 'Unknown',
          citizenshipFront: bo.citizenship_front,
          citizenshipBack: bo.citizenship_back,
          businessPhoto: '',
          status: 'Pending', // default
          kycStatus: 'PENDING',
          dateRegistered: new Date(bo.created_at).toLocaleDateString(),
          fleetSize: 0,
          documentName: 'No Docs',
          location: bo.address || 'Unknown'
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
