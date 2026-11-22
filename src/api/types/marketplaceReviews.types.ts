import { z } from 'zod';

export const REVIEW_TARGET_TYPES = ['tool', 'agent'] as const;
export type ReviewTargetType = (typeof REVIEW_TARGET_TYPES)[number];

export const REVIEW_SORTS = ['recent', 'highest', 'lowest'] as const;
export type ReviewSort = (typeof REVIEW_SORTS)[number];

export const MarketplaceReviewAuthorSchema = z.object({
  id: z.string().uuid(),
  handle: z.string().nullable().optional(),
  display_name: z.string().nullable().optional(),
});

export type MarketplaceReviewAuthor = z.infer<typeof MarketplaceReviewAuthorSchema>;

export const MarketplaceReviewItemSchema = z.object({
  id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  title: z.string().default(''),
  comment: z.string().default(''),
  is_verified_installer: z.boolean().default(true),
  created_at: z.string(),
  updated_at: z.string(),
  author: MarketplaceReviewAuthorSchema,
});

export type MarketplaceReviewItem = z.infer<typeof MarketplaceReviewItemSchema>;

export const MarketplaceRatingDistributionSchema = z.record(z.string(), z.number());
export type MarketplaceRatingDistribution = z.infer<typeof MarketplaceRatingDistributionSchema>;

export const MarketplaceRatingSummarySchema = z.object({
  rating_avg: z.number().default(0),
  rating_count: z.number().int().default(0),
  distribution: MarketplaceRatingDistributionSchema.default({
    '5': 0,
    '4': 0,
    '3': 0,
    '2': 0,
    '1': 0,
  }),
});

export type MarketplaceRatingSummary = z.infer<typeof MarketplaceRatingSummarySchema>;

export const MarketplaceReviewsPaginationSchema = z.object({
  limit: z.number().int().default(20),
  has_more: z.boolean().default(false),
  next_cursor: z.string().nullable().optional(),
});

export type MarketplaceReviewsPagination = z.infer<typeof MarketplaceReviewsPaginationSchema>;

export const MarketplaceReviewsResponseSchema = z.object({
  success: z.boolean(),
  rating_summary: MarketplaceRatingSummarySchema,
  reviews: z.array(MarketplaceReviewItemSchema),
  pagination: MarketplaceReviewsPaginationSchema,
});

export type MarketplaceReviewsResponse = z.infer<typeof MarketplaceReviewsResponseSchema>;

export const SubmitReviewInputSchema = z.object({
  rating: z
    .number()
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
  title: z.string().trim().max(120, 'Title must not exceed 120 characters').default(''),
  comment: z.string().trim().max(2000, 'Comment must not exceed 2000 characters').default(''),
});

export type SubmitReviewInput = z.infer<typeof SubmitReviewInputSchema>;

export const SubmitReviewResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  review: MarketplaceReviewItemSchema,
});

export type SubmitReviewResponse = z.infer<typeof SubmitReviewResponseSchema>;

export const DeleteReviewResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

export type DeleteReviewResponse = z.infer<typeof DeleteReviewResponseSchema>;

export interface ListReviewsQuery {
  readonly sort?: ReviewSort;
  readonly cursor?: string;
  readonly limit?: number;
}
