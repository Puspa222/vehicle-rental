import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import logo from "../../assets/images/logo.png";
import { useAuthStore } from '../../stores/authStore';
import { cn } from '../../lib/utils';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { path: '/businesses', label: 'Businesses', icon: <Briefcase size={20} /> },
  { path: '/users', label: 'Users', icon: <Users size={20} /> },
  { path: '/reports', label: 'Reports', icon: <FileText size={20} /> },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
}) => {
  const { user } = useAuthStore();
  const adminName = user?.full_name || 'Admin User';
  const adminRole = user?.role === 'ADMIN' ? 'Super Admin' : 'Admin';
  const initials = adminName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <aside
      className={cn(
        "shrink-0 h-screen flex flex-col bg-white border-r border-border transition-[width] duration-250 ease-in-out overflow-hidden",
        collapsed ? 'w-[72px]' : 'w-[248px]'
      )}
    >
      <div className={cn("flex items-center py-5 shrink-0 transition-all duration-250", collapsed ? "justify-center px-0" : "px-6 gap-3")}>
        <img src={logo} alt="Logo" className={cn("object-contain transition-all duration-250", collapsed ? "h-7" : "h-8 w-auto")} />
        {!collapsed && (
          <span className="text-xl font-extrabold text-txt tracking-tight mt-0.5">Sarathi</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-1 py-4 px-2.5 overflow-y-auto">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) => cn(
              "flex items-center gap-3 py-2.5 px-3.5 rounded-btn border border-transparent text-txt-secondary text-sm font-medium whitespace-nowrap text-left transition-all duration-fast w-full",
              collapsed && "justify-center px-0",
              isActive ? "bg-primary-light text-primary border-primary/15 font-semibold" : "hover:bg-primary-light hover:text-primary"
            )}
          >
            <span className="shrink-0">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
        <button
          className="flex items-center justify-center w-[30px] h-[30px] bg-transparent border border-border rounded-xs text-txt-secondary shrink-0 transition-all duration-200 hover:bg-primary-light hover:text-primary hover:border-primary mt-2"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </nav>

      {/* Admin info */}
      <div className={cn("flex items-center gap-2.5 py-3.5 px-4 border-t border-border shrink-0", collapsed && "justify-center px-0")}>
        <div className="w-9 h-9 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shrink-0">
          {initials}
        </div>
        {!collapsed && (
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-semibold whitespace-nowrap">{adminName}</span>
            <span className="text-xs text-txt-muted">{adminRole}</span>
          </div>
        )}
      </div>
    </aside>
  );
};
