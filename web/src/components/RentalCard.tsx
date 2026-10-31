import React from 'react';
import { BusinessDetail, KYCStatusApproved } from '@/lib/types';
import { MapPin, Store, Star } from 'lucide-react';
import { formatDistanceKm } from '@/lib/geo';
import { Badge } from './ui/Badge';

interface RentalCardProps {
  business: BusinessDetail;
  onClick?: () => void;
}

export function RentalCard({ business, onClick }: RentalCardProps) {
  const address = business.address;
  const locationString = [address?.tole, address?.local_body, address?.district]
    .filter(Boolean)
    .join(', ');

  const rating = business.average_rating ?? 0;
  const reviewsCount = business.total_reviews ?? 0;

  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-card transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5 hover:border-slate-200 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
        {business.business_photo ? (
          <img
            src={business.business_photo}
            alt={business.business_name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            <Store className="w-12 h-12" />
          </div>
        )}
        
        {business.kyc_status === KYCStatusApproved && (
          <div className="absolute top-3 left-3">
            <Badge variant="success" className="shadow-lg backdrop-blur-md bg-opacity-90">
              Verified Partner
            </Badge>
          </div>
        )}

        {rating > 0 && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-200/50 shadow-sm flex items-center gap-1">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-bold text-slate-900">{rating.toFixed(1)}</span>
            <span className="text-[10px] text-slate-500">({reviewsCount})</span>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-1">
          <h3 className="text-lg font-bold text-slate-900 truncate group-hover:text-primary-400 transition-colors">
            {business.business_name}
          </h3>
        </div>
        
        <div className="flex items-center gap-1.5 text-sm text-slate-600 mt-2">
          <MapPin className="w-4 h-4 shrink-0 text-slate-400" />
          <span className="truncate">{locationString || 'Location not specified'}</span>
        </div>
        {typeof address?.distance_km === 'number' && (
          <p className="text-sm font-medium text-primary-600 mt-2">
            {formatDistanceKm(address.distance_km)} away
          </p>
        )}
      </div>
    </div>
  );
}

