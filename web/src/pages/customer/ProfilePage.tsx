import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/Card';
import { User, Mail, Shield, LogOut } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export function ProfilePage() {
  const { user, logout } = useAuth();

  return (
    <div className="p-6 max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">My Profile</h1>

      <div className="flex flex-col items-center mb-8">
        <div className="w-24 h-24 bg-primary-500 rounded-full flex items-center justify-center text-4xl font-bold text-white shadow-glow mb-4">
          {getInitials(user?.full_name || 'U')}
        </div>
        <h2 className="text-2xl font-bold text-slate-900">{user?.full_name}</h2>
        <p className="text-slate-600">{user?.email}</p>
        <div className="mt-3 px-3 py-1 bg-primary-500/20 text-primary-400 rounded-full text-sm font-medium border border-primary-500/30 flex items-center gap-2">
          <User className="w-4 h-4" /> Customer
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="p-0">
          <div className="divide-y divide-slate-800">
            <div className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Email Address</p>
                <p className="text-slate-800">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Full Name</p>
                <p className="text-slate-800">{user?.full_name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4">
              <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center shrink-0">
                <Shield className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">Account Status</p>
                <p className="text-slate-800">{user?.is_verified ? 'Verified' : 'Unverified'}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button variant="danger" className="w-full" onClick={logout}>
        <LogOut className="w-5 h-5 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
