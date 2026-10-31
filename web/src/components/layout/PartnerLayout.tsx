import React, { useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useUIStore } from '@/stores/uiStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { KYCStatusApproved } from '@/lib/constants';
import { 
  Car, 
  LayoutDashboard, 
  CarFront, 
  Clock, 
  Settings, 
  Star,
  LogOut,
  Menu,
  X,
  PlusCircle
} from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { ToastContainer } from '../ui/Toast';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import logo from '@/assets/logo.png';

export function PartnerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen, toggleSidebar } = useUIStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname, setSidebarOpen]);

  const { data: business } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
  });
  const isApproved = business?.business_details?.kyc_status === KYCStatusApproved;

  const navItems = [
    { to: '/partner', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/partner/vehicles', icon: CarFront, label: 'Vehicles' },
    ...(isApproved ? [{ to: '/partner/vehicle-add', icon: PlusCircle, label: 'Add Vehicle' }] : []),
    { to: '/partner/bookings', icon: Clock, label: 'Bookings' },
    { to: '/partner/reviews', icon: Star, label: 'Reviews' },
    { to: '/partner/profile', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      <ToastContainer />
      <ConfirmDialog />

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <img src={logo} alt="Sarathi Logo" className="w-8 h-8 object-contain" />
          <span className="font-bold text-lg text-slate-900">Sarathi Partner</span>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="p-6 flex items-center justify-between md:justify-start gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-lg shadow-accent/20 overflow-hidden">
              <img src={logo} alt="Sarathi Logo" className="w-8 h-8 object-contain" />
            </div>
            <span className="font-bold text-xl text-slate-900">Partner</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 pb-6">
          <div className="bg-slate-100/50 rounded-xl p-3 flex items-center gap-3 border border-slate-300/50">
            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center text-white font-bold text-sm shrink-0">
              {getInitials(user?.full_name || 'P')}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{user?.full_name}</p>
              <p className="text-xs text-slate-600 truncate">Business Owner</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => cn(
                'sidebar-link', 
                isActive && 'text-black bg-accent/20 border border-accent/30'
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-danger hover:bg-danger/10 transition-colors text-sm font-medium"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto bg-slate-50">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
