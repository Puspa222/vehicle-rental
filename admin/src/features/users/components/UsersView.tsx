import React, { useState } from 'react';
import { Search, Filter, Shield, User, UserCheck, UserMinus, Mail, Calendar } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import type { UserItem, UserRole } from '../../../types';

interface UsersViewProps {
  users: UserItem[];
  onToggleStatus: (id: string) => void;
}

const ROLE_COLOR: Record<UserRole, string> = {
  Admin:          '#dc2626',
  'Business Owner': '#7c3aed',
  Customer:       '#2661E7',
};

export const UsersView: React.FC<UsersViewProps> = ({ users, onToggleStatus }) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | UserRole>('All');

  const filtered = users.filter(u => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'All' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">User Accounts Management</h3>
        <span className="text-muted text-sm">{users.length} registered users</span>
      </div>

      <div className="filter-bar">
        <div className="search-wrap">
          <Search size={16} className="search-wrap__icon" />
          <input
            className="input search-wrap__input"
            type="text"
            placeholder="Search users by name, email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-bar__actions">
          <Filter size={15} className="text-muted" />
          <select className="input select" value={roleFilter} onChange={e => setRoleFilter(e.target.value as any)}>
            <option value="All">All Roles</option>
            <option value="Customer">Customers</option>
            <option value="Business Owner">Business Owners</option>
            <option value="Admin">Admins</option>
          </select>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>User Info</th>
              <th>Role</th>
              <th>Date Joined</th>
              <th>Rentals / Listings</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} className="table__empty">No users match your search.</td></tr>
            ) : (
              filtered.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="flex-row gap-10">
                      <div
                        className="user-avatar"
                        style={{ background: ROLE_COLOR[user.role] }}
                      >
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="fw-600">{user.name}</p>
                        <p className="text-muted text-sm flex-row gap-4"><Mail size={11} />{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="flex-row gap-6 text-sm" style={{ color: ROLE_COLOR[user.role] }}>
                      {user.role === 'Admin' ? <Shield size={13} /> : <User size={13} />}
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className="flex-row gap-4 text-sm text-muted">
                      <Calendar size={13} />{user.dateJoined}
                    </span>
                  </td>
                  <td className="text-sm">
                    {user.role === 'Business Owner'
                      ? `${user.totalRentals} vehicles listed`
                      : `${user.totalRentals} rentals`}
                  </td>
                  <td><StatusBadge variant={user.status} /></td>
                  <td>
                    <div className="btn-group btn-group--right">
                      {user.role !== 'Admin' && (
                        <button
                          className={`btn btn--sm ${user.status === 'Active' ? 'btn--danger' : 'btn--success'}`}
                          onClick={() => onToggleStatus(user.id)}
                        >
                          {user.status === 'Active'
                            ? <><UserMinus size={13} /> Suspend</>
                            : <><UserCheck size={13} /> Activate</>}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
