import React from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { NavTab } from '../../types';

import logo from "../../assets/images/logo.png";

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
  { id: 'businesses', label: 'Businesses', icon: <Briefcase size={20} /> },
  { id: 'users', label: 'Users', icon: <Users size={20} /> },
  { id: 'reports', label: 'Reports', icon: <FileText size={20} /> },
];

interface SidebarProps {
  activeTab: NavTab;
  collapsed: boolean;
  onNavigate: (tab: NavTab) => void;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  collapsed,
  onNavigate,
  onToggleCollapse,
}) => {
  const adminUserStr = localStorage.getItem('adminUser');
  const adminUser = adminUserStr ? JSON.parse(adminUserStr) : null;
  const adminName = adminUser?.full_name || 'Roshan Bhatta';
  const adminRole = adminUser?.role === 'ADMIN' ? 'Super Admin' : 'Admin';
  const initials = adminName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
  <aside className={`sidebar ${collapsed ? 'sidebar--collapsed' : ''}`}>
    <img src={logo} alt="Logo" className="sidebar__logo" />


    {/* Nav */}
    <nav className="sidebar__nav">

      {NAV_ITEMS.map(item => (
        <button
          key={item.id}
          className={`sidebar__nav-item ${activeTab === item.id ? 'sidebar__nav-item--active' : ''}`}
          onClick={() => onNavigate(item.id)}
          title={collapsed ? item.label : undefined}
        >
          <span className="sidebar__nav-icon">{item.icon}</span>
          {!collapsed && <span className="sidebar__nav-label">{item.label}</span>}
        </button>
      ))}
      <button
        className="sidebar__collapse-btn"
        onClick={onToggleCollapse}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </nav>

    {/* Admin info */}
    <div className="sidebar__footer">
      <div className="sidebar__avatar">{initials}</div>
      {!collapsed && (
        <div className="sidebar__admin-info">
          <span className="sidebar__admin-name">{adminName}</span>
          <span className="sidebar__admin-role">{adminRole}</span>
        </div>
      )}
    </div>
  </aside>
  );
};
