import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/Card';
import { Car, Clock, ShieldCheck, Star } from 'lucide-react';
import { Spinner } from '@/components/ui/Spinner';
import { useNavigate } from 'react-router-dom';
import { KYCStatusApproved } from '@/lib/constants';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: business, isLoading: loadingBusiness } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.business.getMe(),
    retry: 1,
  });

  const { data: stats, isLoading: loadingStats } = useQuery({
    queryKey: ['booking-stats'],
    queryFn: () => api.bookings.getBookingCount(),
    enabled: business?.kyc_status === KYCStatusApproved,
  });

  if (loadingBusiness) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  const isApproved = business?.kyc_status === KYCStatusApproved;

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Partner Dashboard
        </h1>
        <p className="text-slate-600 mt-2">Manage your vehicle rental business.</p>
      </div>

      {!isApproved ? (
        <Card className="border-warning/30 bg-warning/5">
          <CardContent className="flex flex-col items-center text-center p-8">
            <ShieldCheck className="w-16 h-16 text-warning mb-4" />
            <h2 className="text-xl font-bold text-slate-900 mb-2">Verification Required</h2>
            <p className="text-slate-600 max-w-md mb-6">
              To start listing vehicles and accepting bookings, you need to complete your KYC verification.
            </p>
            <button
              onClick={() => navigate('/partner/kyc')}
              className="btn-primary bg-accent hover:bg-accent-dark shadow-glow"
            >
              Complete Verification
            </button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Total Bookings"
              value={stats?.total || 0}
              icon={Clock}
              loading={loadingStats}
              color="text-primary-400"
              bgColor="bg-primary-500/10"
            />
            <StatCard
              title="Active (Booked)"
              value={stats?.booked || 0}
              icon={Car}
              loading={loadingStats}
              color="text-accent"
              bgColor="bg-accent/10"
            />
            <StatCard
              title="Picked Up"
              value={stats?.picked_up || 0}
              icon={ShieldCheck}
              loading={loadingStats}
              color="text-success"
              bgColor="bg-success/10"
            />
            <StatCard
              title="Completed"
              value={stats?.completed || 0}
              icon={Star}
              loading={loadingStats}
              color="text-slate-600"
              bgColor="bg-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Recent Bookings</h3>
                <button onClick={() => navigate('/partner/bookings')} className="text-sm text-accent hover:underline">View All</button>
              </div>
              <CardContent className="p-0">
                <div className="p-8 text-center text-slate-600">
                  Select "Bookings" in the sidebar to view full details.
                </div>
              </CardContent>
            </Card>

            <Card>
              <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">Your Vehicles</h3>
                <button onClick={() => navigate('/partner/vehicles')} className="text-sm text-accent hover:underline">Manage</button>
              </div>
              <CardContent className="p-0">
                <div className="p-8 text-center text-slate-600">
                  Select "Vehicles" in the sidebar to view your fleet.
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, loading, color, bgColor }: any) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-6">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bgColor}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
        <div>
          <p className="text-sm font-medium text-slate-600">{title}</p>
          {loading ? (
            <div className="h-8 w-16 bg-slate-100 rounded animate-pulse mt-1" />
          ) : (
            <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
