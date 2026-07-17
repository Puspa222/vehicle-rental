import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { Header } from './components/Header/Header';
import { DashboardView } from './features/dashboard/components/DashboardView';
import { BusinessesView } from './features/Businesses/components/BusinessesView';
import { UsersView } from './features/users/components/UsersView';
import { ReportsView } from './features/reports/components/ReportsView';
import { useAdminData } from './hooks/useAdminData';
import { useAdminBookings } from './hooks/useAdminBookings';
import type { NavTab } from './types';
import { LoginView } from './features/auth/components/LoginView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(!!localStorage.getItem('adminToken'));

  const handleLoginSuccess = (token: string) => {
    localStorage.setItem('adminToken', token);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    setIsAuthenticated(false);
  };

  const { businesses, users, stats, loading, refetch } = useAdminData(isAuthenticated);
  const { bookings } = useAdminBookings(isAuthenticated);

  if (!isAuthenticated) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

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
          onLogout={handleLogout}
        />

        <main className="content-area">
          {loading ? (
            <p style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading…</p>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView stats={stats} users={users} businesses={businesses} bookings={bookings} />
              )}

              {activeTab === 'businesses' && (
                <BusinessesView businesses={businesses} onStatusChange={refetch} />
              )}

              {activeTab === 'users' && (
                <UsersView users={users} />
              )}

              {activeTab === 'reports' && <ReportsView />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;