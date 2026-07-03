import React, { useState } from 'react';
import { Download, TrendingUp } from 'lucide-react';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { MOCK_AUDIT_LOGS, MOCK_REVENUE_DATA } from '../../../data/users.data';
import type { LogType } from '../../../types';

// ─────────────────────────────────────────────────────────────────────────────
// ReportsView — consumes MOCK_AUDIT_LOGS and MOCK_REVENUE_DATA from data layer.
// To replace with real data: swap the imports above with API calls in
// features/reports/api/api.ts and pass data as props or use a hook.
// ─────────────────────────────────────────────────────────────────────────────

export const ReportsView: React.FC = () => {
  const [logFilter, setLogFilter] = useState<'all' | LogType>('all');

  const filteredLogs = MOCK_AUDIT_LOGS.filter(
    log => logFilter === 'all' || log.type === logFilter,
  );

  return (
    <div className="reports-layout">
      {/* ── Charts ─────────────────────────────────────────────────────── */}
      <div className="dashboard-grid">
        {/* Revenue bar chart */}
        <div className="card dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Rental Revenue (Last 6 Months)</h3>
            <button
              className="btn btn--ghost btn--sm"
              onClick={() => alert('Downloading report…')}
            >
              <Download size={14} /> Export CSV
            </button>
          </div>

          <div className="chart-box">
            {MOCK_REVENUE_DATA.map((d, i) => (
              <div key={i} className="chart-bar-col">
                <div className="chart-bar-wrap" style={{ height: `${d.percent}%` }}>
                  <span className="chart-bar-tip">NPR {d.value.toLocaleString()}</span>
                </div>
                <span className="chart-bar-label">{d.month}</span>
              </div>
            ))}
          </div>


        </div>

        {/* Donut / pie vehicle share */}
        <div className="card dashboard-card">
          <div className="card-header">
            <h3 className="card-title">Vehicle Category Share</h3>
          </div>
          <div className="donut"></div>
          <ul className="pie-legend">
            {[
              { label: 'Cars', pct: '45%', color: '#2661E7' },
              { label: 'Motorcycles', pct: '30%', color: '#7c3aed' },
              { label: 'SUVs', pct: '15%', color: '#d97706' },
              { label: 'Electric Vehicles', pct: '10%', color: '#dc2626' },
            ].map(item => (
              <li key={item.label} className="pie-legend__item">
                <span className="pie-legend__dot" style={{ background: item.color }} />
                <span className="pie-legend__label">{item.label}</span>
                <span className="pie-legend__pct fw-600">{item.pct}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Audit logs ─────────────────────────────────────────────────── */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">System Audit Logs</h3>
          <select
            className="input select input--sm"
            value={logFilter}
            onChange={e => setLogFilter(e.target.value as any)}
          >
            <option value="all">All Logs</option>
            <option value="success">Success</option>
            <option value="info">Info</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 190 }}>Timestamp</th>
                <th style={{ width: 100 }}>Type</th>
                <th style={{ width: 130 }}>Module</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => (
                <tr key={log.id}>
                  <td className="text-muted text-sm">{log.timestamp}</td>
                  <td>
                    <StatusBadge variant={log.type} label={log.type.toUpperCase()} size="sm" />
                  </td>
                  <td className="fw-600 text-sm">{log.module}</td>
                  <td className="text-sm">{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
