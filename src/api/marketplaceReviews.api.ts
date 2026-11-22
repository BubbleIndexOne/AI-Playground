import { apiRequest } from './http/client';
import {
  DeleteReviewResponse,
  DeleteReviewResponseSchema,
  ListReviewsQuery,
  MarketplaceReviewsResponse,
  MarketplaceReviewsResponseSchema,
  ReviewTargetType,
  SubmitReviewInput,
  SubmitReviewResponse,
  SubmitReviewResponseSchema,
} from './types/marketplaceReviews.types';

export const marketplaceReviewsApi = {
  /**
   * Lists reviews, average rating, and 1-5 star distribution for a tool or agent.
   */
  list(
    targetType: ReviewTargetType,
    targetId: string,
    query?: ListReviewsQuery
  ): Promise<MarketplaceReviewsResponse> {
    return apiRequest({
      method: 'GET',
      path: `/marketplace/${encodeURIComponent(targetType)}/${encodeURIComponent(targetId)}/reviews`,
      query: {
        sort: query?.sort,
        cursor: query?.cursor,
        limit: query?.limit,
      },
      schema: MarketplaceReviewsResponseSchema,
      security: 'bearer',
    });
  },

  /**
   * Submits or updates a rating review for a tool or agent (verified installers only).
   */
  submit(
    targetType: ReviewTargetType,
    targetId: string,
    body: SubmitReviewInput
  ): Promise<SubmitReviewResponse> {
    return apiRequest({
      method: 'POST',
      path: `/marketplace/${encodeURIComponent(targetType)}/${encodeURIComponent(targetId)}/reviews`,
      body,
      schema: SubmitReviewResponseSchema,
      security: 'bearer',
    });
  },

  /**
   * Deletes the authenticated caller's review for a tool or agent.
   */
  deleteMine(
    targetType: ReviewTargetType,
    targetId: string
  ): Promise<DeleteReviewResponse> {
    return apiRequest({
      method: 'DELETE',
      path: `/marketplace/${encodeURIComponent(targetType)}/${encodeURIComponent(targetId)}/reviews/mine`,
      schema: DeleteReviewResponseSchema,
      security: 'bearer',
    });
  },
};
