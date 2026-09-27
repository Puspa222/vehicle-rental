import React, { useState } from 'react';
import { Search, Filter, Shield, User, Mail, Calendar, Eye } from 'lucide-react';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Modal } from '../components/ui/Modal';
import type { UserItem, UserRole } from '../types';
import { useAdminData } from '../hooks/useAdminData';

const ROLE_COLOR: Record<UserRole, string> = {
  Admin:          '#dc2626',
  'Business Owner': '#7c3aed',
  Customer:       '#2661E7',
};

export const UsersPage: React.FC = () => {
  const { users, loading } = useAdminData();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | UserRole>('All');
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);

  const filtered = users.filter(u => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="bg-surface-card border border-border rounded-card shadow-card p-6">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <h3 className="text-base font-bold text-txt">User Accounts Management</h3>
        <span className="text-txt-muted text-sm">{users.length} registered users</span>
      </div>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative flex-1 min-w-[240px] max-w-[380px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-muted pointer-events-none" />
          <input
            className="w-full pl-9 py-2.5 pr-3.5 bg-surface-bg border border-border rounded-xs text-txt text-[0.88rem] outline-none transition-all duration-fast focus:border-primary focus:shadow-[0_0_0_3px_rgba(38,97,231,0.12)]"
            type="text"
            placeholder="Search users by name, email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-txt-muted" />
          <select 
            className="py-2.5 px-3.5 bg-surface-bg border border-border rounded-xs text-txt text-[0.88rem] outline-none transition-all duration-fast focus:border-primary focus:shadow-[0_0_0_3px_rgba(38,97,231,0.12)] cursor-pointer"
            value={roleFilter} onChange={e => setRoleFilter(e.target.value as any)}
          >
            <option value="All">All Roles</option>
            <option value="Customer">Customers</option>
            <option value="Business Owner">Business Owners</option>
            <option value="Admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-sm">
        <table className="w-full border-collapse text-left text-[0.88rem]">
          <thead>
            <tr>
              <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">User Info</th>
              <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Role</th>
              <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Date Joined</th>
              <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Rentals / Listings</th>
              <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap">Status</th>
              <th className="px-4 py-3 font-semibold text-[0.78rem] uppercase tracking-wide text-txt-muted border-b border-border whitespace-nowrap text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-10 text-txt-muted border-b border-border">No users match your search.</td></tr>
            ) : (
              filtered.map(user => (
                <tr key={user.id} className="hover:bg-black/5 group">
                  <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-[34px] h-[34px] rounded-full text-white text-[0.75rem] font-bold flex items-center justify-center shrink-0"
                        style={{ background: ROLE_COLOR[user.role] }}
                      >
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold">{user.name}</p>
                        <p className="text-txt-muted text-sm flex items-center gap-1"><Mail size={11} />{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                    <span className="flex items-center gap-1.5 text-sm" style={{ color: ROLE_COLOR[user.role] }}>
                      {user.role === 'Admin' ? <Shield size={13} /> : <User size={13} />}
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                    <span className="flex items-center gap-1 text-sm text-txt-muted">
                      <Calendar size={13} />{user.dateJoined}
                    </span>
                  </td>
                  <td className="px-4 py-3 border-b border-border group-last:border-b-0 text-sm">
                    {user.role === 'Business Owner'
                      ? `${user.totalRentals} vehicles listed`
                      : `${user.totalRentals} rentals`}
                  </td>
                  <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                    <StatusBadge variant={user.status} />
                  </td>
                  <td className="px-4 py-3 border-b border-border group-last:border-b-0">
                    <div className="flex items-center gap-1.5 justify-end">
                      <button 
                        className="p-[7px] rounded-xs border border-border bg-transparent text-txt-secondary transition-all duration-fast hover:bg-primary-light hover:text-primary hover:border-primary" 
                        title="View Details" 
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <Modal title="User Details" onClose={() => setSelectedUser(null)}>
          <div className="flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[1.2rem] font-bold">{selectedUser.name}</h3>
                <p className="text-txt-muted text-sm flex items-center gap-1"><Mail size={13} />{selectedUser.email}</p>
              </div>
              <StatusBadge variant={selectedUser.status} size="md" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoItem label="Role" value={<span style={{ color: ROLE_COLOR[selectedUser.role] }}>{selectedUser.role}</span>} />
              <InfoItem label="Date Joined" value={<><Calendar size={13} />{selectedUser.dateJoined}</>} />
              <InfoItem label={selectedUser.role === 'Business Owner' ? 'Vehicles Listed' : 'Total Rentals'} value={selectedUser.totalRentals} />
              <InfoItem label="ID" value={selectedUser.id} />
            </div>
            
            <div className="flex gap-3 border-t border-border pt-4 mt-5">
              {/* Suspend button removed as requested */}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

// ── Tiny helper ───────────────────────────────────────────────────────────────
const InfoItem: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex flex-col gap-[3px]">
    <span className="text-[0.72rem] font-semibold uppercase tracking-[0.4px] text-txt-muted">{label}</span>
    <span className="text-[0.9rem] font-medium flex items-center gap-[5px]">{value}</span>
  </div>
);
