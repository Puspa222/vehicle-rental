import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Spinner } from '@/components/ui/Spinner';
import { MapPin, Store, ArrowLeft } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { VehicleCard } from '@/components/VehicleCard';
import { Pagination } from '@/components/ui/Pagination';
import { ReviewSection } from '@/components/ReviewSection';
import { StarRating } from '@/components/ui/StarRating';
import { KYCStatusApproved } from '@/lib/constants';

export function BusinessDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const { data: business, isLoading: businessLoading } = useQuery({
    queryKey: ['business', id],
    queryFn: () => api.business.getById(id!),
    enabled: !!id,
  });

  const { data: vehiclesData, isLoading: vehiclesLoading } = useQuery({
    queryKey: ['vehicles', 'business', id, page],
    queryFn: () => api.vehicles.list({ 
      business_id: id!, 
      page: page.toString(), 
      limit: itemsPerPage.toString() 
    }),
    enabled: !!id,
  });

  if (businessLoading) {
    return (
      <div className="flex justify-center items-center h-full min-h-[400px]">
        <Spinner size="lg" className="text-primary-500" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="p-6 text-center text-slate-600">
        Business not found.
      </div>
    );
  }

  const address = business.address;
  const locationString = [address?.tole, address?.local_body, address?.district]
    .filter(Boolean)
    .join(', ');

  const averageRating = business.average_rating ?? 0;
  const totalReviews = business.total_reviews ?? 0;

  return (
    <div className="pb-16 animate-fade-in">
      {/* Header / Cover */}
      <div className="relative h-48 md:h-64 bg-slate-100">
        {business.business_photo ? (
          <img 
            src={business.business_photo} 
            alt={business.business_name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <Store className="w-16 h-16" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent"></div>
        
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="absolute top-4 left-4 p-2 bg-black/40 hover:bg-black/60 rounded-full backdrop-blur-md text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-md">
                {business.business_name}
              </h1>
              {business.kyc_status === KYCStatusApproved && (
                <Badge variant="success" className="shadow-sm">Verified</Badge>
              )}
            </div>

            <div className="flex items-center gap-4 text-white/90 text-sm drop-shadow mb-2 flex-wrap">
              <div className="flex items-center gap-1.5 bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-md border border-white/10">
                <StarRating rating={averageRating} size="sm" readonly />
                <span className="font-bold ml-1 text-white">
                  {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
                </span>
                <span className="text-xs text-white/70">({totalReviews})</span>
              </div>

              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 shrink-0 text-white/70" />
                <span>{locationString}</span>
              </div>
            </div>

            {address?.location_url && (
              <a
                href={address.location_url}
                target="_blank"
                rel="noreferrer"
                className="inline-block text-xs font-medium text-white/80 hover:text-white underline underline-offset-2"
              >
                Open in maps
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-12 mt-4">
        {/* Vehicles Section */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-6">Available Vehicles</h2>
          
          {vehiclesLoading ? (
            <div className="flex justify-center py-10">
              <Spinner className="text-primary-500" />
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {vehiclesData?.items?.map((vehicle) => (
                  <VehicleCard 
                    key={vehicle.id} 
                    vehicle={vehicle} 
                    onClick={() => navigate(`/customer/vehicle/${vehicle.id}`)}
                  />
                ))}
                {(!vehiclesData?.items || vehiclesData.items.length === 0) && (
                  <div className="col-span-full text-center py-12 text-slate-600 bg-white rounded-xl border border-slate-200">
                    No vehicles available for this business.
                  </div>
                )}
              </div>
              
              {vehiclesData && vehiclesData.total > 0 && (
                <Pagination
                  currentPage={page}
                  totalItems={vehiclesData.total}
                  itemsPerPage={itemsPerPage}
                  onPageChange={setPage}
                />
              )}
            </div>
          )}
        </section>

        {/* Ratings & Reviews Section */}
        <section className="pt-6 border-t border-slate-200/80">
          <ReviewSection businessId={id!} />
        </section>
      </div>
    </div>
  );
}

