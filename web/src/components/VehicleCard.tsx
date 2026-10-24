import React from 'react';
import { Vehicle } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { User, Fuel, Car, Info } from 'lucide-react';
import { Badge } from './ui/Badge';

interface VehicleCardProps {
  vehicle: Vehicle;
  onClick?: () => void;
}

export function VehicleCard({ vehicle, onClick }: VehicleCardProps) {
  const isAvailable = vehicle.available_number > 0;
  
  return (
    <div
      onClick={onClick}
      className={`group relative overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-card transition-all duration-200 hover:shadow-glass hover:-translate-y-0.5 hover:border-slate-200 ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative">
        {vehicle.photos?.[0] ? (
          <img
            src={vehicle.photos[0]}
            alt={`${vehicle.company} ${vehicle.model}`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-600">
            <Car className="w-12 h-12" />
          </div>
        )}
        
        <div className="absolute top-3 left-3">
          <Badge variant={isAvailable ? 'success' : 'danger'} className="shadow-lg backdrop-blur-md bg-opacity-90">
            {isAvailable ? `${vehicle.available_number} Available` : 'Unavailable'}
          </Badge>
        </div>
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-400 transition-colors">
              {vehicle.company} {vehicle.model}
            </h3>
            <p className="text-sm text-slate-600 mt-0.5">{vehicle.type}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-accent">
              {formatCurrency(vehicle.amount)}
            </p>
            <p className="text-xs text-slate-500">per {vehicle.pricing_type.toLowerCase()}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-200/50">
          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <Fuel className="w-3.5 h-3.5 text-slate-500" />
            <span>{vehicle.fuel_type}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-700">
            <Car className="w-3.5 h-3.5 text-slate-500" />
            <span>{vehicle.total_number} Total</span>
          </div>
        </div>
      </div>
    </div>
  );
}
