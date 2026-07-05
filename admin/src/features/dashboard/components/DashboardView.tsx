import React from 'react';
import {
  Users,
  Briefcase,
  Car,
  Clock,
  CheckCircle,
  AlertTriangle,
} from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import type { DashboardStats, BusinessOwner } from '../../../types';

interface DashboardViewProps {
  stats: DashboardStats;
  pendingBusinesses: BusinessOwner[];
  onViewBusiness: (biz: BusinessOwner) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  pendingBusinesses,
  onViewBusiness,
  onApprove,
  onReject,
}) => (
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

    {/* ── Main grid ──────────────────────────────────────────────────── */}
    <div className="dashboard-grid">
      {/* Pending approvals table */}
      <div className="card dashboard-card">
        <div className="card-header">
          <h3 className="card-title">Pending Business Owner Approvals</h3>
          {pendingBusinesses.length > 0 && (
            <StatusBadge variant="Pending" label={`${pendingBusinesses.length} needed`} size="sm" />
          )}
        </div>

        {pendingBusinesses.length === 0 ? (
          <div className="empty-state">
            <CheckCircle size={44} className="empty-state__icon empty-state__icon--success" />
            <p className="empty-state__text">All caught up! No pending approvals.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Business Info</th>
                  <th>Owner Email</th>
                  <th>Date Registered</th>
                  <th>Fleet</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingBusinesses.map(biz => (
                  <tr key={biz.id}>
                    <td>
                      <p className="fw-600">{biz.businessName}</p>
                      <p className="text-muted text-sm">by {biz.name}</p>
                    </td>
                    <td className="text-sm">{biz.email}</td>
                    <td className="text-sm">{biz.dateRegistered}</td>
                    <td className="text-sm">{biz.fleetSize} vehicles</td>
                    <td>
                      <div className="btn-group btn-group--right">
                        <button className="btn btn--ghost btn--sm" onClick={() => onViewBusiness(biz)}>Details</button>
                        <button className="btn btn--success btn--sm" onClick={() => onApprove(biz.id)}>Approve</button>
                        <button className="btn btn--danger btn--sm" onClick={() => onReject(biz.id)}>Reject</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* System status */}
      <div className="card dashboard-card">
        <div className="card-header">
          <h3 className="card-title">System Status</h3>
        </div>
        <div className="status-list">
          <StatusItem icon={<CheckCircle size={18} />} color="success" title="Database Connection" body="PostgreSQL healthy on port 5432. All migrations applied." />
          <StatusItem icon={<CheckCircle size={18} />} color="primary" title="AI Verification Service" body="OCR & details verification API active on port 8000." />
          <StatusItem icon={<AlertTriangle size={18} />} color="warning" title="Pending Documentation" body="3 businesses require manual review of registration certificates." />
        </div>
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

interface StatusItemProps {
  icon: React.ReactNode;
  color: 'success' | 'primary' | 'warning';
  title: string;
  body: string;
}

const StatusItem: React.FC<StatusItemProps> = ({ icon, color, title, body }) => (
  <div className="status-item">
    <span className={`status-item__icon status-item__icon--${color}`}>{icon}</span>
    <div>
      <p className="status-item__title">{title}</p>
      <p className="status-item__body">{body}</p>
    </div>
  </div>
);
