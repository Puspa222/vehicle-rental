import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';
import { api } from '@/lib/api';
import StarRating from '@/components/StarRating';
import type { BusinessReview } from '@/lib/types';

const PAGE_SIZE = 10;

export default function PartnerReviewsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useColors();

  const [page, setPage] = useState(1);

  const topPad = Platform.OS === 'web' ? 67 : insets.top;
  const botPad = Platform.OS === 'web' ? 34 : insets.bottom + 20;

  // Get current user's business detail
  const { data: whoAmI, isLoading: isWhoAmILoading } = useQuery({
    queryKey: ['business-me'],
    queryFn: () => api.whoAmI.getMe(),
  });

  const businessId = whoAmI?.business_details?.id;

  // Get business reviews
  const {
    data: reviewsData,
    isLoading: isReviewsLoading,
    isFetching,
  } = useQuery({
    queryKey: ['partner-reviews', businessId, page],
    queryFn: () => api.reviews.getByBusinessId(businessId!, page, PAGE_SIZE),
    enabled: !!businessId,
  });

  const averageRating = reviewsData?.average_rating ?? 0;
  const totalReviews = reviewsData?.total_reviews ?? 0;
  const reviews = reviewsData?.reviews ?? [];

  const totalPages = Math.ceil(totalReviews / PAGE_SIZE);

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

  const isLoading = isWhoAmILoading || (isReviewsLoading && page === 1);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Customer Reviews
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: botPad }]}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : !businessId ? (
          <View style={styles.center}>
            <Ionicons name="alert-circle-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Business profile not found.
            </Text>
          </View>
        ) : (
          <>
            {/* Overview Card */}
            <View
              style={[
                styles.summaryCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.summaryTitle, { color: colors.mutedForeground }]}>
                OVERALL RATING
              </Text>
              <Text style={[styles.avgRating, { color: colors.foreground }]}>
                {averageRating > 0 ? averageRating.toFixed(1) : 'N/A'}
              </Text>
              <StarRating rating={averageRating} starSize={24} />
              <Text style={[styles.totalReviews, { color: colors.mutedForeground }]}>
                Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
              </Text>
            </View>

            {/* Reviews List */}
            <View style={styles.listSection}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                All Reviews ({totalReviews})
              </Text>

              {reviews.length === 0 ? (
                <View
                  style={[
                    styles.emptyCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <Ionicons name="chatbubbles-outline" size={40} color={colors.mutedForeground} />
                  <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                    No customer reviews received yet.
                  </Text>
                </View>
              ) : (
                reviews.map((rev: BusinessReview) => (
                  <View
                    key={rev.id}
                    style={[
                      styles.reviewCard,
                      { backgroundColor: colors.card, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.reviewHeader}>
                      <View style={styles.userInfo}>
                        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
                          <Text style={styles.avatarText}>
                            {(rev.user_name || 'U').charAt(0).toUpperCase()}
                          </Text>
                        </View>
                        <View>
                          <Text style={[styles.userName, { color: colors.foreground }]}>
                            {rev.user_name || 'Anonymous Customer'}
                          </Text>
                          <Text style={[styles.dateText, { color: colors.mutedForeground }]}>
                            {formatDate(rev.created_at)}
                          </Text>
                        </View>
                      </View>
                      <StarRating rating={rev.rating} starSize={14} />
                    </View>

                    {rev.review ? (
                      <Text style={[styles.commentText, { color: colors.foreground }]}>
                        {rev.review}
                      </Text>
                    ) : null}
                  </View>
                ))
              )}

              {isFetching && page > 1 && (
                <ActivityIndicator color={colors.primary} style={{ marginVertical: 10 }} />
              )}

              {/* Pagination */}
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
                    <Text style={styles.pageBtnText}>Previous</Text>
                  </TouchableOpacity>

                  <Text style={[styles.pageNumberText, { color: colors.foreground }]}>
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
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Inter_600SemiBold',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 16,
  },
  center: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 12,
  },
  summaryCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  summaryTitle: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
  avgRating: {
    fontSize: 38,
    fontFamily: 'Inter_700Bold',
  },
  totalReviews: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  listSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  emptyCard: {
    padding: 30,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
  },
  reviewCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
  userName: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  dateText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
  },
  commentText: {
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
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  pageBtnText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  pageNumberText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
});
