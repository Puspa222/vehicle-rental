import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { RentalCard } from '@/components/RentalCard';
import { Spinner } from '@/components/ui/Spinner';
import { useNavigate } from 'react-router-dom';
import { Pagination } from '@/components/ui/Pagination';
import { Filter, X } from 'lucide-react';
import { Province, District, LocalBody, KYCStatusApproved, BoolEnumTrue } from '@/lib/types';

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const itemsPerPage = 8;
  const [showFilters, setShowFilters] = useState(false);

  // Filters state
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [localBody, setLocalBody] = useState('');

  // Location Queries
  const { data: provinces } = useQuery({
    queryKey: ['provinces'],
    queryFn: () => api.location.provinces(),
  });

  const { data: districts } = useQuery({
    queryKey: ['districts', province],
    queryFn: () => api.location.districts(province),
    enabled: !!province,
  });

  const { data: localBodies } = useQuery({
    queryKey: ['localBodies', district],
    queryFn: () => api.location.localBodies(district),
    enabled: !!district,
  });

  // Effect to reset dependent filters when parent changes
  useEffect(() => {
    setDistrict('');
    setLocalBody('');
    setPage(1);
  }, [province]);

  useEffect(() => {
    setLocalBody('');
    setPage(1);
  }, [district]);

  // Business Query
  const { data, isLoading } = useQuery({
    queryKey: ['businesses', page, province, district, localBody],
    queryFn: () => {
      const params: Record<string, string> = {
        page: page.toString(),
        limit: itemsPerPage.toString(),
        kyc_status: KYCStatusApproved,
        details_completed: BoolEnumTrue,
      };
      if (province) params.province = province;
      if (district) params.district = district;
      if (localBody) params.local_body = localBody;
      return api.business.list(params);
    },
  });

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto animate-fade-in">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Hello, {user?.full_name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-sm md:text-base text-slate-600 mt-1">Find the best rentals near you.</p>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 shadow-sm rounded-xl hover:border-primary-500 hover:text-primary-600 transition-all w-full md:w-auto font-medium"
        >
          {showFilters ? (
            <>
              <X className="w-5 h-5 text-slate-600" />
              <span className="text-slate-600">Hide Filters</span>
            </>
          ) : (
            <>
              <Filter className="w-5 h-5 text-slate-600" />
              <span className="text-slate-600">Filter Location</span>
            </>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-card">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Province</label>
            <select
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800"
            >
              <option value="">All Provinces</option>
              {provinces?.items?.map((p: Province) => (
                <option key={p.province_id} value={p.province_id}>{p.english_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">District</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              disabled={!province}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 disabled:opacity-50"
            >
              <option value="">All Districts</option>
              {districts?.items?.map((d: District) => (
                <option key={d.district_id} value={d.district_id}>{d.english_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Local Body</label>
            <select
              value={localBody}
              onChange={(e) => setLocalBody(e.target.value)}
              disabled={!district}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-slate-800 disabled:opacity-50"
            >
              <option value="">All Local Bodies</option>
              {localBodies?.items?.map((l: LocalBody) => (
                <option key={l.localbody_id} value={l.localbody_id}>{l.english_name}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <h2 className="text-xl font-bold text-slate-900 mb-4">Rental Businesses</h2>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Spinner size="lg" className="text-primary-500" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {data?.items?.map((business) => (
              <RentalCard
                key={business.id}
                business={business}
                onClick={() => {
                  if (business.id) {
                    navigate(`/customer/business/${business.id}`);
                  }
                }}
              />
            ))}
            {(!data?.items || data.items.length === 0) && (
              <div className="col-span-full text-center py-12 text-slate-600">
                No rental businesses found in this area.
              </div>
            )}
          </div>

          <Pagination
            currentPage={page}
            totalItems={data?.total || 0}
            itemsPerPage={itemsPerPage}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
