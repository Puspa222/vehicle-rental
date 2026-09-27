import React from 'react';
import { Bell, LogOut } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/businesses': 'Businesses',
  '/users': 'Users',
  '/reports': 'Reports',
};

interface HeaderProps {
  pendingCount?: number;
}

export const Header: React.FC<HeaderProps> = ({ pendingCount = 0 }) => {
  const location = useLocation();
  const { logout } = useAuthStore();
  const title = ROUTE_TITLES[location.pathname] || 'Admin';

  return (
    <header className="h-header flex items-center justify-between px-7 bg-surface-card/85 backdrop-blur-sm border-b border-border shrink-0">
      <div className="text-lg font-bold tracking-tight">{title} Overview</div>
      <div className="flex items-center gap-3">
        <div className="relative w-[38px] h-[38px] rounded-btn border border-border bg-transparent flex items-center justify-center text-txt-secondary cursor-pointer transition-all duration-fast hover:bg-primary-light hover:text-primary" aria-label="Notifications">
          <Bell size={20} />
          {pendingCount > 0 && (
            <span className="absolute top-[7px] right-[7px] w-2 h-2 bg-danger rounded-full border-[1.5px] border-surface-card" />
          )}
        </div>
        <button
          className="inline-flex items-center gap-1.5 border border-border rounded-xs font-semibold text-xs px-3 py-1.5 bg-surface-card text-txt transition-all duration-fast hover:border-primary hover:text-primary"
          onClick={logout}
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </header>
  );
};
