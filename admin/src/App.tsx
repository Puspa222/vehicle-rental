import React, { useState } from 'react';
import { Sidebar }         from './components/Sidebar/Sidebar';
import { Header }          from './components/Header/Header';
import { DashboardView }   from './features/dashboard/components/DashboardView';
import { BusinessesView }  from './features/Businesses/components/BusinessesView';
import { UsersView }       from './features/users/components/UsersView';
import { ReportsView }     from './features/reports/components/ReportsView';
import { Modal }           from './components/ui/Modal';
import { useAdminData }    from './hooks/useAdminData';
import type { NavTab, BusinessOwner } from './types';
import { Check, X, FileText } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// App — layout shell only.
// All data / actions come from useAdminData hook.
// Views are dumb components that receive data and callbacks as props.
// ─────────────────────────────────────────────────────────────────────────────

const App: React.FC = () => {
  const [activeTab,  setActiveTab]  = useState<NavTab>('dashboard');
  const [collapsed,  setCollapsed]  = useState(false);
  const [reviewing,  setReviewing]  = useState<BusinessOwner | null>(null);

  const {
    businesses,
    users,
    stats,
    pendingBusinesses,
    approveBusiness,
    rejectBusiness,
    toggleUserStatus,
  } = useAdminData();

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab}
        collapsed={collapsed}
        onNavigate={setActiveTab}
        onToggleCollapse={() => setCollapsed(c => !c)}
      />

      <div className="main-panel">
        <Header
          activeTab={activeTab}
          pendingCount={stats.pendingApprovals}
          onLogout={() => alert('Signing out…')}
        />

        <main className="content-area">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              pendingBusinesses={pendingBusinesses}
              onViewBusiness={setReviewing}
              onApprove={approveBusiness}
              onReject={rejectBusiness}
            />
          )}

          {activeTab === 'businesses' && (
            <BusinessesView
              businesses={businesses}
              onApprove={approveBusiness}
              onReject={rejectBusiness}
            />
          )}

          {activeTab === 'users' && (
            <UsersView
              users={users}
              onToggleStatus={toggleUserStatus}
            />
          )}

          {activeTab === 'reports' && <ReportsView />}
        </main>
      </div>

      {/* ── Quick-review modal (opened from Dashboard) ─────────────────── */}
      {reviewing && (
        <Modal title="Review Registration" onClose={() => setReviewing(null)}>
          <div className="modal-body">
            <div className="modal-body__head">
              <div>
                <h3 className="modal-body__biz-name">{reviewing.businessName}</h3>
                <p className="text-muted text-sm">Submitted by {reviewing.name}</p>
              </div>
            </div>

            <div className="info-grid">
              <div className="info-item">
                <span className="info-item__label">Registration No.</span>
                <span className="info-item__value">{reviewing.registrationNumber}</span>
              </div>
              <div className="info-item">
                <span className="info-item__label">Fleet Size</span>
                <span className="info-item__value">{reviewing.fleetSize} Vehicles</span>
              </div>
              <div className="info-item">
                <span className="info-item__label">Email</span>
                <span className="info-item__value">{reviewing.email}</span>
              </div>
              <div className="info-item">
                <span className="info-item__label">Phone</span>
                <span className="info-item__value">{reviewing.phone}</span>
              </div>
            </div>

            <div className="doc-card">
              <div className="doc-card__info">
                <FileText size={22} className="doc-card__file-icon" />
                <div>
                  <p className="fw-500 text-sm">{reviewing.documentName}</p>
                  <p className="text-muted text-xs">PDF · 2.4 MB</p>
                </div>
              </div>
            </div>

            <div className="modal-body__actions">
              <button
                className="btn btn--success btn--full"
                onClick={() => { approveBusiness(reviewing.id); setReviewing(null); }}
              >
                <Check size={15} /> Approve Account
              </button>
              <button
                className="btn btn--danger btn--full"
                onClick={() => { rejectBusiness(reviewing.id); setReviewing(null); }}
              >
                <X size={15} /> Reject
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default App;
