import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import StarRating from './StarRating';
import type { BusinessReview } from '@/lib/types';
import { useDialog } from '@/context/DialogContext';

interface ReviewSectionProps {
  businessId: string;
}

const PAGE_SIZE = 5;

export default function ReviewSection({ businessId }: ReviewSectionProps) {
  const colors = useColors();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const dialog = useDialog();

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
    refetch,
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
      setCommentInput('');
      setRatingInput(5);
      setFormError(null);
    },
    onError: (err: any) => {
      setFormError(err.message || 'Failed to submit review');
    },
  });

  // Update Review Mutation
  const updateMutation = useMutation({
    mutationFn: (data: { reviewId: string; rating: number; review?: string }) =>
      api.reviews.update(data.reviewId, { rating: data.rating, review: data.review }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-reviews', businessId] });
      setIsEditing(false);
      setCommentInput('');
      setRatingInput(5);
      setFormError(null);
    },
    onError: (err: any) => {
      setFormError(err.message || 'Failed to update review');
    },
  });

  // Delete Review Mutation
  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => api.reviews.delete(reviewId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-reviews', businessId] });
      setIsEditing(false);
      setCommentInput('');
      setRatingInput(5);
    },
    onError: (err: any) => {
      dialog.alert('Error', err.message || 'Failed to delete review');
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

  const handleSubmitReview = () => {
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

  dialog.confirm({
    title: 'Delete Review',
    message: 'Are you sure you want to delete your review?',
    confirmLabel: 'Delete',
    variant: 'destructive',
    onConfirm: () => {
      deleteMutation.mutate(myReview.id);
    },
  });
};
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const totalPages = Math.ceil(totalReviews / PAGE_SIZE);
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <View style={styles.container}>
      <Text style={[styles.sectionHeader, { color: colors.foreground }]}>
        Ratings & Reviews
      </Text>

      {/* Summary Header Card */}
      <View
        style={[
          styles.summaryCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <View style={styles.summaryLeft}>
          <Text style={[styles.avgRatingText, { color: colors.foreground }]}>
            {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
          </Text>
          <StarRating rating={averageRating} starSize={20} />
          <Text style={[styles.totalReviewsText, { color: colors.mutedForeground }]}>
            {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
          </Text>
        </View>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginVertical: 20 }} />
      ) : (
        <>
          {/* User Review / Form Section */}
          {user ? (
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {myReview && !isEditing ? (
                // My Review View Card
                <View style={styles.myReviewBox}>
                  <View style={styles.myReviewHeader}>
                    <View style={styles.myReviewTitleRow}>
                      <Ionicons name="person-circle-outline" size={24} color={colors.primary} />
                      <Text style={[styles.myReviewTitle, { color: colors.foreground }]}>
                        Your Review
                      </Text>
                    </View>
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        onPress={handleStartEdit}
                        style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
                      >
                        <Ionicons name="pencil-outline" size={14} color={colors.foreground} />
                        <Text style={[styles.actionBtnText, { color: colors.foreground }]}>
                          Edit
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={handleDeleteReview}
                        disabled={deleteMutation.isPending}
                        style={[styles.actionBtn, { backgroundColor: '#FEE2E2' }]}
                      >
                        {deleteMutation.isPending ? (
                          <ActivityIndicator size="small" color="#DC2626" />
                        ) : (
                          <>
                            <Ionicons name="trash-outline" size={14} color="#DC2626" />
                            <Text style={[styles.actionBtnText, { color: '#DC2626' }]}>
                              Delete
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.ratingDateRow}>
                    <StarRating rating={myReview.rating} starSize={16} />
                    <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
                      {formatDate(myReview.updated_at || myReview.created_at)}
                    </Text>
                  </View>

                  {myReview.review ? (
                    <Text style={[styles.reviewComment, { color: colors.foreground }]}>
                      {myReview.review}
                    </Text>
                  ) : (
                    <Text style={[styles.noCommentText, { color: colors.mutedForeground }]}>
                      No text review provided
                    </Text>
                  )}
                </View>
              ) : (
                // Review Input / Edit Form
                <View style={styles.formContent}>
                  <Text style={[styles.formTitle, { color: colors.foreground }]}>
                    {isEditing ? 'Edit Your Review' : 'Write a Review'}
                  </Text>

                  <View style={styles.starPickerRow}>
                    <Text style={[styles.label, { color: colors.mutedForeground }]}>
                      Select Rating:
                    </Text>
                    <StarRating
                      rating={ratingInput}
                      interactive={true}
                      starSize={28}
                      onRatingChange={setRatingInput}
                    />
                  </View>

                  <TextInput
                    style={[
                      styles.textInput,
                      {
                        backgroundColor: colors.background,
                        borderColor: colors.border,
                        color: colors.foreground,
                      },
                    ]}
                    placeholder="Share your experience (optional)..."
                    placeholderTextColor={colors.mutedForeground}
                    multiline
                    numberOfLines={3}
                    value={commentInput}
                    onChangeText={setCommentInput}
                    textAlignVertical="top"
                  />

                  {formError && (
                    <Text style={styles.errorText}>{formError}</Text>
                  )}

                  <View style={styles.formButtonsRow}>
                    {isEditing && (
                      <TouchableOpacity
                        style={[styles.cancelBtn, { borderColor: colors.border }]}
                        onPress={handleCancelEdit}
                        disabled={isSubmitting}
                      >
                        <Text style={[styles.cancelBtnText, { color: colors.foreground }]}>
                          Cancel
                        </Text>
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      style={[
                        styles.submitBtn,
                        { backgroundColor: colors.primary, flex: isEditing ? 1 : 0 },
                      ]}
                      onPress={handleSubmitReview}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <ActivityIndicator color="#fff" size="small" />
                      ) : (
                        <Text style={styles.submitBtnText}>
                          {isEditing ? 'Update Review' : 'Submit Review'}
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          ) : (
            <View
              style={[
                styles.formCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.guestPrompt, { color: colors.mutedForeground }]}>
                Please log in to leave a review.
              </Text>
            </View>
          )}

          {/* Reviews List */}
          <View style={styles.reviewsListSection}>
            <Text style={[styles.subTitle, { color: colors.foreground }]}>
              Customer Reviews ({totalReviews})
            </Text>

            {reviews.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="chatbubbles-outline"
                  size={36}
                  color={colors.mutedForeground}
                />
                <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                  No reviews yet. Be the first to leave a review!
                </Text>
              </View>
            ) : (
              reviews.map((rev: BusinessReview) => (
                <View
                  key={rev.id}
                  style={[
                    styles.reviewItemCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.reviewItemHeader}>
                    <View style={styles.userAvatarRow}>
                      <View style={[styles.avatarCircle, { backgroundColor: colors.primary }]}>
                        <Text style={styles.avatarInitial}>
                          {(rev.user_name || 'U').charAt(0).toUpperCase()}
                        </Text>
                      </View>
                      <View>
                        <Text style={[styles.userName, { color: colors.foreground }]}>
                          {rev.user_name || 'Anonymous User'}
                        </Text>
                        <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
                          {formatDate(rev.created_at)}
                        </Text>
                      </View>
                    </View>
                    <StarRating rating={rev.rating} starSize={14} />
                  </View>

                  {rev.review ? (
                    <Text style={[styles.reviewText, { color: colors.foreground }]}>
                      {rev.review}
                    </Text>
                  ) : null}
                </View>
              ))
            )}

            {/* Reviews Pagination */}
            {totalPages > 1 && (
              <View style={styles.paginationRow}>
                <TouchableOpacity
                  disabled={page <= 1 || isFetching}
                  onPress={() => setPage(p => Math.max(1, p - 1))}
                  style={[
                    styles.pageBtn,
                    { backgroundColor: page > 1 ? colors.primary : colors.border },
                  ]}
                >
                  <Ionicons name="chevron-back" size={16} color="#fff" />
                  <Text style={styles.pageBtnText}>Prev</Text>
                </TouchableOpacity>

                <Text style={[styles.pageInfoText, { color: colors.foreground }]}>
                  Page {page} of {totalPages}
                </Text>

                <TouchableOpacity
                  disabled={page >= totalPages || isFetching}
                  onPress={() => setPage(p => Math.min(totalPages, p + 1))}
                  style={[
                    styles.pageBtn,
                    {
                      backgroundColor:
                        page < totalPages ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.pageBtnText}>Next</Text>
                  <Ionicons name="chevron-forward" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    gap: 14,
  },
  sectionHeader: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  summaryCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLeft: {
    alignItems: 'center',
    gap: 4,
  },
  avgRatingText: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
  },
  totalReviewsText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  formCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  guestPrompt: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  myReviewBox: {
    gap: 10,
  },
  myReviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  myReviewTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  myReviewTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  actionBtnText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  ratingDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  reviewComment: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  noCommentText: {
    fontSize: 13,
    fontStyle: 'italic',
    fontFamily: 'Inter_400Regular',
  },
  formContent: {
    gap: 12,
  },
  formTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  starPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    minHeight: 80,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
  },
  formButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  cancelBtn: {
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  submitBtn: {
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 10,
    width: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  reviewsListSection: {
    gap: 10,
    marginTop: 8,
  },
  subTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyContainer: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  reviewItemCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  reviewItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  userName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  reviewText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    lineHeight: 20,
  },
  paginationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  pageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  pageBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  pageInfoText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
});
