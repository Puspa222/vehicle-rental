import { useState } from 'react';
import type { BusinessOwner, UserItem, DashboardStats } from '../types';
import { MOCK_BUSINESSES } from '../data/businesses.data';
import { MOCK_USERS } from '../data/users.data';

// ─────────────────────────────────────────────────────────────────────────────
// useAdminData — centralised state management for the admin dashboard.
//
// HOW TO SWAP TO REAL API:
//   1. Replace the useState initialisers below with useEffect + fetch/axios
//      calls to the actual endpoints in features/*/api/api.ts
//   2. Remove the imports from ../data/* once real data flows in.
// ─────────────────────────────────────────────────────────────────────────────

export function useAdminData() {
  const [businesses, setBusinesses] = useState<BusinessOwner[]>(MOCK_BUSINESSES);
  const [users, setUsers] = useState<UserItem[]>(MOCK_USERS);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const stats: DashboardStats = {
    totalUsers: users.length,
    activeBusinesses: businesses.filter(b => b.status === 'Approved').length,
    pendingApprovals: businesses.filter(b => b.status === 'Pending').length,
    totalRentals: 8430,
    revenue: 124500,
  };

  const pendingBusinesses = businesses.filter(b => b.status === 'Pending');

  // ── Actions ────────────────────────────────────────────────────────────────

  const approveBusiness = (id: string) => {
    setBusinesses(prev =>
      prev.map(biz => {
        if (biz.id !== id) return biz;
        // Ensure the owner exists in the users list as Business Owner
        setUsers(prevUsers => {
          const exists = prevUsers.some(u => u.email === biz.email);
          if (exists) {
            return prevUsers.map(u =>
              u.email === biz.email ? { ...u, role: 'Business Owner' as const } : u,
            );
          }
          return [
            ...prevUsers,
            {
              id: `u_${Date.now()}`,
              name: biz.name,
              email: biz.email,
              role: 'Business Owner' as const,
              status: 'Active' as const,
              totalRentals: biz.fleetSize,
              dateJoined: biz.dateRegistered,
            },
          ];
        });
        return { ...biz, status: 'Approved' as const };
      }),
    );
  };

  const rejectBusiness = (id: string) => {
    setBusinesses(prev =>
      prev.map(biz => (biz.id === id ? { ...biz, status: 'Rejected' as const } : biz)),
    );
  };

  const toggleUserStatus = (id: string) => {
    setUsers(prev =>
      prev.map(user =>
        user.id === id
          ? { ...user, status: user.status === 'Active' ? 'Suspended' as const : 'Active' as const }
          : user,
      ),
    );
  };

  return {
    // data
    businesses,
    users,
    stats,
    pendingBusinesses,
    // actions
    approveBusiness,
    rejectBusiness,
    toggleUserStatus,
  };
}
