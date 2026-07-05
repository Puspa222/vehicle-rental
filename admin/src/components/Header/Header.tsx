import React from 'react';
import { Bell, LogOut } from 'lucide-react';
import type { NavTab } from '../../types';

const TAB_LABELS: Record<NavTab, string> = {
  dashboard:  'Dashboard',
  businesses: 'Businesses',
  users:      'Users',
  reports:    'Reports',
};

interface HeaderProps {
  activeTab: NavTab;
  pendingCount: number;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, pendingCount, onLogout }) => (
  <header className="header">
    <div className="header__title">{TAB_LABELS[activeTab]} Overview</div>
    <div className="header__actions">
      <div className="header__bell" aria-label="Notifications">
        <Bell size={20} />
        {pendingCount > 0 && (
          <span className="header__bell-badge">{pendingCount}</span>
        )}
      </div>
      <button className="btn btn--secondary btn--sm" onClick={onLogout}>
        <LogOut size={15} />
        Logout
      </button>
    </div>
  </header>
);
