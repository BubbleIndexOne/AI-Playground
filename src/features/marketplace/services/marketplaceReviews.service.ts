import { marketplaceReviewsApi } from '../../../api/marketplaceReviews.api';
import {
  DeleteReviewResponse,
  ListReviewsQuery,
  MarketplaceReviewsResponse,
  ReviewTargetType,
  SubmitReviewInput,
  SubmitReviewResponse,
} from '../../../api/types/marketplaceReviews.types';

export const marketplaceReviewsService = {
  list(
    targetType: ReviewTargetType,
    targetId: string,
    query?: ListReviewsQuery
  ): Promise<MarketplaceReviewsResponse> {
    return marketplaceReviewsApi.list(targetType, targetId, query);
  },

  submit(
    targetType: ReviewTargetType,
    targetId: string,
    body: SubmitReviewInput
  ): Promise<SubmitReviewResponse> {
    return marketplaceReviewsApi.submit(targetType, targetId, body);
  },

  deleteMine(
    targetType: ReviewTargetType,
    targetId: string
  ): Promise<DeleteReviewResponse> {
    return marketplaceReviewsApi.deleteMine(targetType, targetId);
  },
};
