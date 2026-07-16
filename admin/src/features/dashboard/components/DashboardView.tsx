import React from 'react';
import {
  Users,
  Briefcase,
  Car,
  Clock,
} from 'lucide-react';
import type { DashboardStats } from '../../../types';

interface DashboardViewProps {
  stats: DashboardStats;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ stats }) => (
  <div>
    {/* ── Stat cards ─────────────────────────────────────────────────── */}
    <div className="stats-grid">
      <StatCard
        label="Total Users"
        value={stats.totalUsers.toLocaleString()}
        icon={<Users size={22} />}
        accent="blue"
      />
      <StatCard
        label="Active Businesses"
        value={String(stats.activeBusinesses)}
        icon={<Briefcase size={22} />}
        accent="purple"
      />
      <StatCard
        label="Pending Approvals"
        value={String(stats.pendingApprovals)}
        icon={<Clock size={22} />}
        accent="orange"
      />
      <StatCard
        label="Total Rentals"
        value={stats.totalRentals.toLocaleString()}
        icon={<Car size={22} />}
        accent="emerald"
      />
    </div>

    {/* ── Content area — left empty for user to add ──────────────────── */}
    <div className="dashboard-grid" style={{ marginTop: '1.5rem' }}>
      <div className="card dashboard-card" style={{ minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Dashboard content coming soon…</p>
      </div>
    </div>
  </div>
);

// ── Sub-components ────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  accent: 'blue' | 'purple' | 'orange' | 'emerald';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, accent }) => (
  <div className="card stat-card">
    <div className="stat-card__info">
      <span className="stat-card__label">{label}</span>
      <span className="stat-card__value">{value}</span>
    </div>
    <div className={`stat-card__icon-wrap stat-card__icon-wrap--${accent}`}>{icon}</div>
  </div>
);
