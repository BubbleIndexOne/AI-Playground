import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ListReviewsQuery,
  ReviewTargetType,
  SubmitReviewInput,
} from '../../../api/types/marketplaceReviews.types';
import { marketplaceReviewsService } from '../services/marketplaceReviews.service';
import {
  MARKETPLACE_TOOLS_QUERY_KEY,
  MARKETPLACE_TOOL_DETAIL_QUERY_KEY,
} from './useMarketplace';

export const MARKETPLACE_REVIEWS_QUERY_KEY = [
  'marketplace',
  'reviews',
] as const;

export function useMarketplaceReviewsQuery(
  targetType: ReviewTargetType,
  targetId: string | null | undefined,
  query?: ListReviewsQuery,
  enabled = true
) {
  return useQuery({
    queryKey: [
      ...MARKETPLACE_REVIEWS_QUERY_KEY,
      targetType,
      targetId,
      query ?? {},
    ],
    queryFn: () =>
      marketplaceReviewsService.list(targetType, targetId!, query),
    enabled: Boolean(enabled && targetId),
    staleTime: 15_000,
  });
}

export function useMarketplaceReviewsMutations(
  targetType: ReviewTargetType,
  targetId: string | null | undefined
) {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: [...MARKETPLACE_REVIEWS_QUERY_KEY, targetType, targetId],
    });
    if (targetType === 'tool') {
      queryClient.invalidateQueries({
        queryKey: MARKETPLACE_TOOL_DETAIL_QUERY_KEY,
      });
      queryClient.invalidateQueries({ queryKey: MARKETPLACE_TOOLS_QUERY_KEY });
    }
  };

  const submitReviewMutation = useMutation({
    mutationFn: (body: SubmitReviewInput) =>
      marketplaceReviewsService.submit(targetType, targetId!, body),
    onSuccess: invalidate,
  });

  const deleteReviewMutation = useMutation({
    mutationFn: () =>
      marketplaceReviewsService.deleteMine(targetType, targetId!),
    onSuccess: invalidate,
  });

  return {
    submitReviewMutation,
    deleteReviewMutation,
  };
}
