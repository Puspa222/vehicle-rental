import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { RentalCard } from '@/components/RentalCard';
import { NearbyRentalsMap } from '@/components/map/NearbyRentalsMap';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { Pagination } from '@/components/ui/Pagination';
import { getCurrentPosition } from '@/lib/geo';
import type { BusinessDetail } from '@/lib/types';
import { KYCStatusApproved, BoolEnumTrue } from '@/lib/constants';
import { MapPin, Navigation, RefreshCw } from 'lucide-react';

const EMPTY_BUSINESSES: BusinessDetail[] = [];

export function RentalsPage() {
  const navigate = useNavigate();
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  const enableLocation = async () => {
    setLocating(true);
    setLocationError('');
    try {
      const pos = await getCurrentPosition();
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      setPage(1);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err && 'code' in err ? Number((err as { code: number }).code) : 0;
      setLocationError(
        code === 1
          ? 'Location permission was denied. Allow location access to see nearby rentals.'
          : 'Could not determine your location. Try again.',
      );
    } finally {
      setLocating(false);
    }
  };

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['nearby-businesses', coords?.lat, coords?.lng, page],
    queryFn: () =>
      api.business.list({
        page: page.toString(),
        limit: itemsPerPage.toString(),
        kyc_status: KYCStatusApproved,
        details_completed: BoolEnumTrue,
        latitude: String(coords!.lat),
        longitude: String(coords!.lng),
      }),
    enabled: !!coords,
  });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Nearby rentals</h1>
          <p className="text-sm md:text-base text-slate-600 mt-1">
            Turn on location to see rental shops closest to you.
          </p>
        </div>
        {coords && (
          <Button
            type="button"
            variant="secondary"
            onClick={enableLocation}
            loading={locating}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            Refresh location
          </Button>
        )}
      </div>

      {!coords ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-card">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-500/10 flex items-center justify-center">
            <MapPin className="w-8 h-8 text-primary-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Find shops near you</h2>
          <p className="text-slate-600 max-w-md mx-auto mb-6">
            Allow location access so we can sort rental businesses by distance and show them on the map.
          </p>
          {locationError && <p className="text-sm text-danger mb-4">{locationError}</p>}
          <Button type="button" onClick={enableLocation} loading={locating} leftIcon={<Navigation className="w-4 h-4" />}>
            Turn on location
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="h-[340px] md:h-[420px] w-full overflow-hidden rounded-2xl border border-slate-200 shadow-card">
            {isLoading ? (
              <div className="h-full flex items-center justify-center bg-slate-50">
                <Spinner size="lg" className="text-primary-500" />
              </div>
            ) : (
              <NearbyRentalsMap
                userLat={coords.lat}
                userLng={coords.lng}
                businesses={data?.items ?? EMPTY_BUSINESSES}
                onSelectBusiness={(id) => navigate(`/customer/business/${id}`)}
              />
            )}
          </div>

          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Nearest shops</h2>
            {isFetching && !isLoading && <Spinner className="text-primary-500" />}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-16">
              <Spinner size="lg" className="text-primary-500" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {data?.items?.map((business) => (
                  <RentalCard
                    key={business.id}
                    business={business}
                    onClick={() => {
                      if (business.id) navigate(`/customer/business/${business.id}`);
                    }}
                  />
                ))}
                {(!data?.items || data.items.length === 0) && (
                  <div className="col-span-full text-center py-12 text-slate-600 bg-white rounded-xl border border-slate-200">
                    No rental shops with a map location were found near you.
                  </div>
                )}
              </div>
              <Pagination
                currentPage={page}
                totalItems={data?.total || 0}
                itemsPerPage={itemsPerPage}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
