import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Star, MessageSquare, Edit3, Trash2, User as UserIcon, Send, LogIn, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { useUIStore } from '@/stores/uiStore';
import { StarRating } from '@/components/ui/StarRating';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { Pagination } from '@/components/ui/Pagination';
import type { BusinessReview } from '@/lib/types';
import { getInitials } from '@/lib/utils';

interface ReviewSectionProps {
  businessId: string;
}

const PAGE_SIZE = 5;

export function ReviewSection({ businessId }: ReviewSectionProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { success, error: toastError } = useToast();
  const openConfirm = useUIStore((s) => s.openConfirm);

  const [page, setPage] = useState(1);
  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch Reviews
  const {
    data: reviewsData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['business-reviews', businessId, page],
    queryFn: () => api.reviews.getByBusinessId(businessId, page, PAGE_SIZE),
    enabled: !!businessId,
  });

  const averageRating = reviewsData?.average_rating ?? 0;
  const totalReviews = reviewsData?.total_reviews ?? 0;
  const myReview = reviewsData?.my_review ?? null;
  const reviews = reviewsData?.reviews ?? [];

  // Create Review Mutation
  const createMutation = useMutation({
    mutationFn: (data: { rating: number; review?: string }) =>
      api.reviews.create(businessId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-reviews', businessId] });
      queryClient.invalidateQueries({ queryKey: ['business', businessId] });
      success('Review submitted successfully!');
      setCommentInput('');
      setRatingInput(5);
      setFormError(null);
    },
    onError: (err: any) => {
      const msg = err.message || 'Failed to submit review';
      setFormError(msg);
      toastError(msg);
    },
  });

  // Update Review Mutation
  const updateMutation = useMutation({
    mutationFn: (data: { reviewId: string; rating: number; review?: string }) =>
      api.reviews.update(data.reviewId, { rating: data.rating, review: data.review }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-reviews', businessId] });
      queryClient.invalidateQueries({ queryKey: ['business', businessId] });
      success('Review updated successfully!');
      setIsEditing(false);
      setCommentInput('');
      setRatingInput(5);
      setFormError(null);
    },
    onError: (err: any) => {
      const msg = err.message || 'Failed to update review';
      setFormError(msg);
      toastError(msg);
    },
  });

  // Delete Review Mutation
  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => api.reviews.delete(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-reviews', businessId] });
      queryClient.invalidateQueries({ queryKey: ['business', businessId] });
      success('Review deleted');
      setIsEditing(false);
      setCommentInput('');
      setRatingInput(5);
    },
    onError: (err: any) => {
      toastError(err.message || 'Failed to delete review');
    },
  });

  const handleStartEdit = () => {
    if (myReview) {
      setRatingInput(myReview.rating);
      setCommentInput(myReview.review || '');
      setIsEditing(true);
      setFormError(null);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setRatingInput(5);
    setCommentInput('');
    setFormError(null);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (ratingInput < 1 || ratingInput > 5) {
      setFormError('Please select a star rating between 1 and 5');
      return;
    }

    setFormError(null);
    const payload = {
      rating: ratingInput,
      review: commentInput.trim() ? commentInput.trim() : undefined,
    };

    if (isEditing && myReview) {
      updateMutation.mutate({ reviewId: myReview.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDeleteReview = () => {
    if (!myReview) return;

    openConfirm({
      title: 'Delete Review',
      message: 'Are you sure you want to delete your review? This action cannot be undone.',
      confirmLabel: 'Delete Review',
      variant: 'destructive',
      onConfirm: async () => {
        await deleteMutation.mutateAsync(myReview.id);
      },
    });
  };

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

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
          Ratings & Reviews
        </h2>
      </div>

      {/* Summary Rating Overview Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100 min-w-[110px]">
            <span className="text-4xl font-extrabold text-slate-900 tracking-tight">
              {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
            </span>
            <span className="text-xs text-slate-500 font-medium mt-1">out of 5</span>
          </div>

          <div>
            <StarRating rating={averageRating} size="lg" readonly />
            <p className="text-sm text-slate-600 font-medium mt-2">
              Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="lg" className="text-primary-500" />
        </div>
      ) : (
        <>
          {/* User Review / Submission Form */}
          {user ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              {myReview && !isEditing ? (
                /* My Review View Card */
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary-500/10 text-primary-600 flex items-center justify-center font-bold text-sm">
                        {getInitials(user.full_name || 'U')}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm">Your Review</h4>
                        <p className="text-xs text-slate-500">
                          {formatDate(myReview.updated_at || myReview.created_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleStartEdit}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        onClick={handleDeleteReview}
                        disabled={deleteMutation.isPending}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {deleteMutation.isPending ? (
                          <Spinner size="sm" className="text-rose-600" />
                        ) : (
                          <>
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StarRating rating={myReview.rating} size="md" readonly />
                  </div>

                  {myReview.review ? (
                    <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line bg-slate-50/70 p-4 rounded-xl border border-slate-100">
                      {myReview.review}
                    </p>
                  ) : (
                    <p className="text-slate-400 text-xs italic">No text comment provided.</p>
                  )}
                </div>
              ) : (
                /* Write or Edit Review Form */
                <form onSubmit={handleSubmitReview} className="space-y-4">
                  <h3 className="font-bold text-slate-900 text-base">
                    {isEditing ? 'Edit Your Review' : 'Write a Review'}
                  </h3>

                  <div className="flex items-center gap-4 py-2">
                    <span className="text-sm font-medium text-slate-700">Select Rating:</span>
                    <StarRating
                      rating={ratingInput}
                      readonly={false}
                      size="xl"
                      onChange={(r) => setRatingInput(r)}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      Your Review (optional)
                    </label>
                    <textarea
                      rows={3}
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      placeholder="Share details of your rental experience with this business..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all resize-y"
                    />
                  </div>

                  {formError && (
                    <div className="flex items-center gap-2 p-3 bg-rose-50 text-rose-600 text-xs rounded-xl border border-rose-100">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-3 pt-2">
                    {isEditing && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={handleCancelEdit}
                        disabled={isSubmitting}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        Cancel
                      </Button>
                    )}
                    <Button type="submit" loading={isSubmitting} className="gap-2">
                      <Send className="w-4 h-4" />
                      {isEditing ? 'Update Review' : 'Submit Review'}
                    </Button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-primary-500/10 text-primary-600 flex items-center justify-center mx-auto mb-3">
                <LogIn className="w-6 h-6" />
              </div>
              <h4 className="font-semibold text-slate-900 mb-1">Want to leave a review?</h4>
              <p className="text-sm text-slate-600 max-w-md mx-auto mb-4">
                Log in to your customer account to share your feedback and experience.
              </p>
              <Button onClick={() => navigate('/login')} variant="secondary" size="sm">
                Log In to Review
              </Button>
            </div>
          )}

          {/* Customer Reviews List */}
          <div className="space-y-4 pt-2">
            <h3 className="font-bold text-slate-900 text-base">
              Customer Reviews ({totalReviews})
            </h3>

            {reviews.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-10 text-center text-slate-500">
                <MessageSquare className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="font-medium text-slate-700">No reviews yet</p>
                <p className="text-xs text-slate-500 mt-1">
                  Be the first customer to leave a review for this partner.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev: BusinessReview) => (
                  <div
                    key={rev.id}
                    className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 transition-all hover:border-slate-300"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-semibold text-slate-700 text-sm">
                          {rev.user_name ? getInitials(rev.user_name) : <UserIcon className="w-4 h-4 text-slate-500" />}
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 text-sm">
                            {rev.user_name || 'Verified Customer'}
                          </h4>
                          <span className="text-xs text-slate-500">
                            {formatDate(rev.created_at)}
                          </span>
                        </div>
                      </div>

                      <StarRating rating={rev.rating} size="sm" readonly />
                    </div>

                    {rev.review && (
                      <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-line pl-12">
                        {rev.review}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Reviews Pagination */}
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
        </>
      )}
    </div>
  );
}
