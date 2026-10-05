import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Star, MessageSquare, User as UserIcon, ShieldAlert, Award } from 'lucide-react';
import { api } from '@/lib/api';
import { Spinner } from '@/components/ui/Spinner';
import { StarRating } from '@/components/ui/StarRating';
import { Pagination } from '@/components/ui/Pagination';
import type { BusinessReview } from '@/lib/types';
import { getInitials } from '@/lib/utils';

const PAGE_SIZE = 10;

export function ReviewsPage() {
  const [page, setPage] = useState(1);

  // Fetch logged in partner user & business details
  const { data: whoAmI, isLoading: whoAmILoading } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
  });

  const businessId = whoAmI?.business_details?.id;

  // Fetch customer reviews for this business
  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    isFetching,
  } = useQuery({
    queryKey: ['partner-reviews', businessId, page],
    queryFn: () => api.reviews.getByBusinessId(businessId!, page, PAGE_SIZE),
    enabled: !!businessId,
  });

  const averageRating = reviewsData?.average_rating ?? 0;
  const totalReviews = reviewsData?.total_reviews ?? 0;
  const reviews = reviewsData?.reviews ?? [];

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const isLoading = whoAmILoading || (reviewsLoading && page === 1);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Spinner size="lg" className="text-accent" />
      </div>
    );
  }

  if (!businessId) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 shadow-sm space-y-4">
          <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Business Profile Not Registered</h2>
          <p className="text-slate-600 max-w-md mx-auto">
            Please register your business details and complete KYC verification to view customer reviews.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
          <Award className="w-8 h-8 text-amber-500" />
          Customer Reviews
        </h1>
        <p className="text-slate-600 mt-1">
          Monitor feedback and ratings submitted by customers who rented your vehicles.
        </p>
      </div>

      {/* Summary Header Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="flex flex-col items-center justify-center p-5 bg-amber-50 rounded-2xl border border-amber-200/60 min-w-[130px]">
            <span className="text-5xl font-black text-slate-900 tracking-tight">
              {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
            </span>
            <span className="text-xs text-amber-700 font-semibold mt-1">Average Score</span>
          </div>

          <div className="space-y-2">
            <StarRating rating={averageRating} size="xl" readonly />
            <p className="text-sm font-semibold text-slate-700">
              Overall Rating based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
            </p>
            <p className="text-xs text-slate-500">
              High ratings help your vehicles rank higher in customer search results.
            </p>
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            All Reviews ({totalReviews})
          </h2>
          {isFetching && <Spinner size="sm" className="text-accent" />}
        </div>

        {reviews.length === 0 ? (
          <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center text-slate-500 shadow-sm space-y-3">
            <MessageSquare className="w-12 h-12 mx-auto text-slate-300" />
            <h3 className="text-lg font-semibold text-slate-800">No customer reviews yet</h3>
            <p className="text-sm text-slate-500 max-w-sm mx-auto">
              Once customers complete bookings and review your business, their ratings will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev: BusinessReview) => (
              <div
                key={rev.id}
                className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-3 transition-all hover:border-slate-300"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-accent/10 text-accent font-bold flex items-center justify-center text-sm border border-accent/20">
                      {rev.user_name ? getInitials(rev.user_name) : <UserIcon className="w-5 h-5 text-slate-500" />}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-base">
                        {rev.user_name || 'Verified Customer'}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {formatDate(rev.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                    <StarRating rating={rev.rating} size="sm" readonly />
                    <span className="text-xs font-bold text-slate-800">{rev.rating}.0</span>
                  </div>
                </div>

                {rev.review ? (
                  <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                    {rev.review}
                  </p>
                ) : (
                  <p className="text-xs italic text-slate-400">Customer rated without a written review.</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalReviews > PAGE_SIZE && (
          <div className="pt-4">
            <Pagination
              currentPage={page}
              totalItems={totalReviews}
              itemsPerPage={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
