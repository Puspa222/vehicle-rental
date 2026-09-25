import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { VehicleCard } from '@/components/VehicleCard';
import { Spinner } from '@/components/ui/Spinner';
import { useNavigate } from 'react-router-dom';
import { Pagination } from '@/components/ui/Pagination';
import { Filter, X, Search } from 'lucide-react';
import { VEHICLE_TYPES, FUEL_TYPES, PRICING_TYPES } from '@/lib/types';
import { useDebounce } from '@/hooks/useDebounce';

export function CustomerVehiclesPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;

  // Filters state
  const [type, setType] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [pricingType, setPricingType] = useState('');
  const [companySearch, setCompanySearch] = useState('');
  const [modelSearch, setModelSearch] = useState('');
  
  const debouncedCompany = useDebounce(companySearch, 500);
  const debouncedModel = useDebounce(modelSearch, 500);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [type, fuelType, pricingType, debouncedCompany, debouncedModel]);

  // Vehicles Query
  const { data, isLoading } = useQuery({
    queryKey: ['customer-vehicles', page, type, fuelType, pricingType, debouncedCompany, debouncedModel],
    queryFn: () => {
      const params: Record<string, string> = {
        page: page.toString(),
        limit: itemsPerPage.toString(),
      };
      if (type) params.type = type;
      if (fuelType) params.fuel_type = fuelType;
      if (pricingType) params.pricing_type = pricingType;
      if (debouncedCompany) params.company = debouncedCompany;
      if (debouncedModel) params.model = debouncedModel;
      
      return api.vehicles.list(params);
    },
  });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Explore Vehicles
          </h1>
          <p className="text-sm md:text-base text-slate-600 mt-1">Find the perfect vehicle for your needs.</p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-card">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Vehicle Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800"
            >
              <option value="">All Types</option>
              {VEHICLE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Fuel Type</label>
            <select
              value={fuelType}
              onChange={(e) => setFuelType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800"
            >
              <option value="">All Fuel Types</option>
              {FUEL_TYPES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Pricing</label>
            <select
              value={pricingType}
              onChange={(e) => setPricingType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800"
            >
              <option value="">All Pricing</option>
              {PRICING_TYPES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Company</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search company..."
                value={companySearch}
                onChange={(e) => setCompanySearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 pl-8 text-slate-800 placeholder:text-slate-600"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-3" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Model</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search model..."
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 pl-8 text-slate-800 placeholder:text-slate-600"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-2.5 top-3" />
            </div>
          </div>
        </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" className="text-primary-500" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {data?.items?.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                vehicle={vehicle}
                onClick={() => navigate(`/customer/vehicle/${vehicle.id}`)}
              />
            ))}
            {(!data?.items || data.items.length === 0) && (
              <div className="col-span-full text-center py-12 text-slate-600 bg-white rounded-xl border border-slate-200">
                No vehicles found matching your criteria.
              </div>
            )}
          </div>

          {data && data.total > 0 && (
            <Pagination
              currentPage={page}
              totalItems={data.total}
              itemsPerPage={itemsPerPage}
              onPageChange={setPage}
            />
          )}
        </div>
      )}
    </div>
  );
}
