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
import { useAdminData } from '../hooks/useAdminData';
import { useAdminBookings } from '../hooks/useAdminBookings';

type StatKey = 'users' | 'businesses' | 'pending' | 'rentals';

const ACCENT_STYLES: Record<string, { bg: string; text: string }> = {
  blue: { bg: 'bg-primary/10', text: 'text-primary' },
  purple: { bg: 'bg-violet-500/10', text: 'text-violet-600' },
  orange: { bg: 'bg-warning/10', text: 'text-warning' },
  emerald: { bg: 'bg-success/10', text: 'text-success' },
};

export const DashboardPage: React.FC = () => {
  const { businesses, users, stats, loading } = useAdminData();
  const { bookings, loading: bookingsLoading } = useAdminBookings();

  const [expanded, setExpanded] = useState<StatKey | null>(null);

  if (loading || bookingsLoading) {
    return <p className="text-txt-muted">Loading dashboard data...</p>;
  }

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
      <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4 mb-6">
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
        <div className="bg-surface-card border border-border rounded-card shadow-card p-5 mt-4">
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
        {/* Pending approvals card */}
        <div className="bg-surface-card border border-border rounded-card shadow-card p-5 h-full">
          <h3 className="mb-4 text-[0.95rem] font-bold">Pending Approvals</h3>
          {pendingBusinesses.length === 0 ? (
            <p className="text-txt-muted text-sm">Nothing pending right now.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {pendingBusinesses.slice(0, 5).map(b => (
                <div key={b.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-sm">{b.businessName}</p>
                    <p className="text-txt-muted text-xs flex items-center gap-1">
                      <Mail size={11} />{b.email}
                    </p>
                  </div>
                  <span className="text-xs text-txt-muted">{b.dateRegistered}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent bookings card */}
        <div className="bg-surface-card border border-border rounded-card shadow-card p-5 h-full">
          <h3 className="mb-4 text-[0.95rem] font-bold">Recent Bookings</h3>
          {recentBookings.length === 0 ? (
            <p className="text-txt-muted text-sm">No bookings yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {recentBookings.map(bk => (
                <div key={bk.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-semibold text-sm">{bk.businessName}</p>
                    <p className="text-txt-muted text-xs flex items-center gap-1">
                      <MapPin size={11} />{bk.userName}
                    </p>
                  </div>
                  <span className="text-xs text-txt-muted">{bk.bookingStatus}</span>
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

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent, expanded, onClick }) => {
  const accentStyle = ACCENT_STYLES[accent];
  return (
    <div
      className={`bg-surface-card border rounded-card shadow-card p-6 flex items-center justify-between cursor-pointer transition-shadow duration-[250ms] hover:shadow-md ${expanded ? 'border-gray-400' : 'border-border'}`}
      onClick={onClick}
    >
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-txt-muted">{label}</span>
        <span className="text-3xl font-extrabold text-txt leading-tight">{value}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${accentStyle.bg} ${accentStyle.text}`}>
          {icon}
        </div>
        <ChevronDown
          size={16}
          className={`text-txt-muted transition-transform duration-150 ${expanded ? 'rotate-180' : ''}`}
        />
      </div>
    </div>
  );
};

interface BreakdownRow {
  id: string;
  primary: string;
  secondary: string;
  tag: string;
}

const BreakdownList: React.FC<{ title: string; rows: BreakdownRow[]; emptyMessage: string }> = ({ title, rows, emptyMessage }) => (
  <div>
    <h3 className="mb-4 text-[0.95rem] font-bold">{title}</h3>
    {rows.length === 0 ? (
      <p className="text-txt-muted text-sm">{emptyMessage}</p>
    ) : (
      <div className="flex flex-col gap-2.5 max-h-80 overflow-y-auto">
        {rows.map(row => (
          <div key={row.id} className="flex justify-between items-center py-2 border-b border-border">
            <div>
              <p className="font-semibold text-sm">{row.primary}</p>
              <p className="text-txt-muted text-xs">{row.secondary}</p>
            </div>
            <span className="text-xs text-txt-muted">{row.tag}</span>
          </div>
        ))}
      </div>
    )}
  </div>
);