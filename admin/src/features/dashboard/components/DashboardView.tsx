import React, { useState } from 'react';
import {
  Users,
  Briefcase,
  Car,
  Clock,
  ChevronDown,
  Mail,
  MapPin,
} from 'lucide-react';
import type { DashboardStats, BusinessOwner, UserItem } from '../../../types';
import type { BookingItem } from '../../../hooks/useAdminBookings'; // adjust path if needed

interface DashboardViewProps {
  stats: DashboardStats;
  users: UserItem[];
  businesses: BusinessOwner[];
  bookings: BookingItem[];
}

type StatKey = 'users' | 'businesses' | 'pending' | 'rentals';

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  users = [],
  businesses = [],
  bookings = [],
}) => {
  const [expanded, setExpanded] = useState<StatKey | null>(null);

  const toggle = (key: StatKey) => setExpanded(prev => (prev === key ? null : key));

  const pendingBusinesses = businesses.filter(b => b.status === 'Pending');
  const approvedBusinesses = businesses.filter(b => b.status === 'Approved');
  const activeUsers = users.filter(u => u.status === 'Active');
  const suspendedUsers = users.filter(u => u.status === 'Suspended');

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div>
      {/* ── Stat cards ─────────────────────────────────────────────────── */}
      <div className="stats-grid">
        <StatCard
          label="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={<Users size={22} />}
          accent="blue"
          expanded={expanded === 'users'}
          onClick={() => toggle('users')}
        />
        <StatCard
          label="Active Businesses"
          value={String(stats.activeBusinesses)}
          icon={<Briefcase size={22} />}
          accent="purple"
          expanded={expanded === 'businesses'}
          onClick={() => toggle('businesses')}
        />
        <StatCard
          label="Pending Approvals"
          value={String(stats.pendingApprovals)}
          icon={<Clock size={22} />}
          accent="orange"
          expanded={expanded === 'pending'}
          onClick={() => toggle('pending')}
        />
        <StatCard
          label="Total Rentals"
          value={stats.totalRentals.toLocaleString()}
          icon={<Car size={22} />}
          accent="emerald"
          expanded={expanded === 'rentals'}
          onClick={() => toggle('rentals')}
        />
      </div>

      {/* ── Expanded breakdown panel ───────────────────────────────────── */}
      {expanded && (
        <div className="card" style={{ marginTop: '1rem', padding: '1.25rem' }}>
          {expanded === 'users' && (
            <BreakdownList
              title="Users Breakdown"
              rows={[
                ...activeUsers.map(u => ({ id: u.id, primary: u.name, secondary: u.email, tag: 'Active' })),
                ...suspendedUsers.map(u => ({ id: u.id, primary: u.name, secondary: u.email, tag: 'Suspended' })),
              ]}
              emptyMessage="No users found."
            />
          )}
          {expanded === 'businesses' && (
            <BreakdownList
              title="Active Businesses"
              rows={approvedBusinesses.map(b => ({ id: b.id, primary: b.businessName, secondary: b.location, tag: 'Approved' }))}
              emptyMessage="No approved businesses yet."
            />
          )}
          {expanded === 'pending' && (
            <BreakdownList
              title="Pending Approvals"
              rows={pendingBusinesses.map(b => ({ id: b.id, primary: b.businessName, secondary: b.email, tag: 'Pending' }))}
              emptyMessage="No pending approvals."
            />
          )}
          {expanded === 'rentals' && (
            <BreakdownList
              title="Recent Rentals"
              rows={bookings.map(bk => ({
                id: bk.id,
                primary: bk.businessName,
                secondary: `${bk.userName} · ${bk.pickUpDate} → ${bk.returnDate}`,
                tag: bk.bookingStatus,
              }))}
              emptyMessage="No rentals recorded."
            />
          )}
        </div>
      )}

      {/* ── Content area ──────────────────────────────────────────────── */}
      <div className="dashboard-grid" style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        {/* Pending approvals card */}
        <div className="card dashboard-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>Pending Approvals</h3>
          {pendingBusinesses.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Nothing pending right now.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {pendingBusinesses.slice(0, 5).map(b => (
                <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{b.businessName}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={11} />{b.email}
                    </p>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.dateRegistered}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent bookings card */}
        <div className="card dashboard-card" style={{ padding: '1.25rem' }}>
          <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>Recent Bookings</h3>
          {recentBookings.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No bookings yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentBookings.map(bk => (
                <div key={bk.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{bk.businessName}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={11} />{bk.userName}
                    </p>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{bk.bookingStatus}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ── Sub-components ────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: 'blue' | 'purple' | 'orange' | 'emerald';
  expanded: boolean;
  onClick: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent, expanded, onClick }) => (
  <div
    className="card stat-card"
    onClick={onClick}
    style={{ cursor: 'pointer', border: expanded ? '1px solid var(--border-color-strong, #999)' : undefined }}
  >
    <div className="stat-card__info">
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div className={`stat-card__icon-wrap stat-card__icon-wrap--${accent}`}>{icon}</div>
      <ChevronDown
        size={16}
        style={{
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.15s',
          color: 'var(--text-muted)',
        }}
      />
    </div>
  </div>
);

interface BreakdownRow {
  id: string;
  primary: string;
  secondary: string;
  tag: string;
}

const BreakdownList: React.FC<{ title: string; rows: BreakdownRow[]; emptyMessage: string }> = ({ title, rows, emptyMessage }) => (
  <div>
    <h3 style={{ marginBottom: '1rem', fontSize: '0.95rem' }}>{title}</h3>
    {rows.length === 0 ? (
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{emptyMessage}</p>
    ) : (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', maxHeight: '320px', overflowY: 'auto' }}>
        {rows.map(row => (
          <div key={row.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--border-color)' }}>
            <div>
              <p style={{ fontWeight: 600, fontSize: '0.85rem' }}>{row.primary}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{row.secondary}</p>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.tag}</span>
          </div>
        ))}
      </div>
    )}
  </div>
);