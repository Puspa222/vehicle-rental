import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { VehicleCard } from '@/components/VehicleCard';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { PlusCircle, Car, Pencil } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/ui/EmptyState';
import { Pagination } from '@/components/ui/Pagination';
import { KYCStatusApproved } from '@/lib/constants';

export function VehiclesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: business } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
  });

  const businessId = business?.business_details?.id;
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const { data, isLoading } = useQuery({
    queryKey: ['vehicles-mine', businessId, page],
    queryFn: () => api.vehicles.list({ 
      business_id: businessId || '',
      page: page.toString(),
      limit: itemsPerPage.toString()
    }),
    enabled: !!businessId,
  });

  const isApproved = business?.business_details?.kyc_status === KYCStatusApproved;

  return (
    <div className="p-6 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Vehicles</h1>
          <p className="text-slate-600 mt-1">Manage your fleet.</p>
        </div>
        {isApproved && (
          <Button onClick={() => navigate('/partner/vehicle-add')} leftIcon={<PlusCircle className="w-5 h-5" />}>
            Add Vehicle
          </Button>
        )}
      </div>

      {!isApproved ? (
        <EmptyState
          icon={Car}
          title="Verification Required"
          description="Complete your KYC verification to list vehicles."
          action={{
            label: "Complete Verification",
            onClick: () => navigate('/partner/kyc')
          }}
        />
      ) : isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" className="text-accent" />
        </div>
      ) : data?.items && data.items.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {data.items.map((vehicle) => (
              <div key={vehicle.id} className="relative">
                <VehicleCard vehicle={vehicle} />
                <button
                  onClick={() => navigate(`/partner/vehicle-edit/${vehicle.id}`)}
                  className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-sm text-slate-800 text-xs font-semibold shadow-md border border-white/60 hover:bg-white hover:shadow-lg transition-all duration-200 cursor-pointer"
                >
                  <Pencil className="w-3 h-3" />
                  Edit
                </button>
              </div>
            ))}
          </div>
          
          <Pagination
            currentPage={page}
            totalItems={data.total || 0}
            itemsPerPage={itemsPerPage}
            onPageChange={setPage}
          />
        </div>
      ) : (
        <EmptyState
          icon={Car}
          title="No vehicles yet"
          description="You haven't listed any vehicles for rent."
          action={{
            label: "Add your first vehicle",
            onClick: () => navigate('/partner/vehicle-add')
          }}
        />
      )}
    </div>
  );
}
