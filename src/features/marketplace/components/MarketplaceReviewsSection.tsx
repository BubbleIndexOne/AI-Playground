/**
 * @fileoverview Main community reviews section for marketplace tools and agents.
 * Composes aggregate distribution, review submission form, and paginated review list.
 */

import { CheckCircle2, MessageSquare } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { ReviewSort, ReviewTargetType } from '../../../api/types/marketplaceReviews.types';
import { Badge, toast } from '../../../shared/ui';
import { formatDateTime } from '../../../shared/utils/formatters';
import { useAuthSession } from '../../auth/hooks/useAuth';
import { useProfileQuery } from '../../profile/hooks/useProfile';
import {
  useMarketplaceReviewsMutations,
  useMarketplaceReviewsQuery,
} from '../hooks/useMarketplaceReviews';
import { MarketplaceRatingDistribution } from './MarketplaceRatingDistribution';
import { MarketplaceReviewForm } from './MarketplaceReviewForm';
import { StarRating } from './StarRating';

interface MarketplaceReviewsSectionProps {
  readonly targetType: ReviewTargetType;
  readonly targetId: string;
  readonly targetName: string;
  readonly isInstalled: boolean;
}

export function MarketplaceReviewsSection({
  targetType,
  targetId,
  targetName,
  isInstalled,
}: MarketplaceReviewsSectionProps) {
  const { isAuthenticated } = useAuthSession();
  const { data: profile } = useProfileQuery(isAuthenticated);

  const [sort, setSort] = useState<ReviewSort>('recent');
  const [isEditing, setIsEditing] = useState(false);
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const { data: reviewsData, isLoading } = useMarketplaceReviewsQuery(
    targetType,
    targetId,
    { sort }
  );

  const { submitReviewMutation, deleteReviewMutation } =
    useMarketplaceReviewsMutations(targetType, targetId);

  const summary = reviewsData?.rating_summary;
  const reviews = reviewsData?.reviews ?? [];

  // Check if current user already submitted a review
  const myReview = useMemo(() => {
    if (!profile?.id) return null;
    return reviews.find((r) => r.author.id === profile.id) ?? null;
  }, [reviews, profile?.id]);

  const handleStartEdit = () => {
    if (myReview) {
      setRating(myReview.rating);
      setTitle(myReview.title);
      setComment(myReview.comment);
    } else {
      setRating(5);
      setTitle('');
      setComment('');
    }
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      toast.error('Invalid rating', 'Please select a star rating between 1 and 5.');
      return;
    }

    try {
      await submitReviewMutation.mutateAsync({
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      toast.success(
        myReview ? 'Review updated' : 'Review submitted',
        `Thank you for reviewing ${targetName}!`
      );
      setIsEditing(false);
    } catch (err) {
      toast.error(
        'Submission failed',
        err instanceof Error ? err.message : String(err)
      );
    }
  };

  const handleDeleteReview = async () => {
    try {
      await deleteReviewMutation.mutateAsync();
      toast.info('Review removed', 'Your review has been deleted.');
      setIsEditing(false);
    } catch (err) {
      toast.error(
        'Failed to delete review',
        err instanceof Error ? err.message : String(err)
      );
    }
  };

  const distribution = summary?.distribution ?? {
    '5': 0,
    '4': 0,
    '3': 0,
    '2': 0,
    '1': 0,
  };
  const totalRatings = summary?.rating_count ?? 0;
  const avgRating = summary?.rating_avg ?? 0;

  return (
    <div className="space-y-6 pt-4 border-t border-subtle">
      {/* Header & Rating Breakdown */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-semibold text-primary flex items-center gap-2">
            <span>Community Reviews</span>
            <span className="text-muted text-[13px] font-normal">
              ({totalRatings})
            </span>
          </h3>
          <p className="text-[12px] text-secondary">
            Verified ratings and feedback from installers.
          </p>
        </div>

        {/* Sorting Pills */}
        {totalRatings > 0 && (
          <div className="flex items-center gap-1 bg-app p-1 rounded-lg border border-subtle text-[11px]">
            {(['recent', 'highest', 'lowest'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSort(s)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer capitalize ${
                  sort === s
                    ? 'bg-raised text-primary shadow-xs'
                    : 'text-muted hover:text-primary'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Aggregate Score & Distribution Histogram */}
      <MarketplaceRatingDistribution
        avgRating={avgRating}
        totalRatings={totalRatings}
        distribution={distribution}
      />

      {/* Write / Edit Review Card */}
      {isAuthenticated && (
        <MarketplaceReviewForm
          targetType={targetType}
          targetName={targetName}
          isInstalled={isInstalled}
          isEditing={isEditing}
          myReview={myReview}
          rating={rating}
          title={title}
          comment={comment}
          isSubmitting={submitReviewMutation.isPending}
          isDeleting={deleteReviewMutation.isPending}
          onRatingChange={setRating}
          onTitleChange={setTitle}
          onCommentChange={setComment}
          onStartEdit={handleStartEdit}
          onCancelEdit={handleCancelEdit}
          onSubmit={handleSubmitReview}
          onDelete={handleDeleteReview}
        />
      )}

      {/* Reviews List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="p-4 rounded-xl border border-subtle bg-app/40 animate-pulse space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <div className="w-20 h-4 bg-muted/20 rounded-md" />
                  <div className="w-16 h-3 bg-muted/20 rounded-md" />
                </div>
                <div className="w-1/2 h-4 bg-muted/20 rounded-md" />
                <div className="w-full h-3 bg-muted/20 rounded-md" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-subtle text-center text-secondary">
            <MessageSquare size={24} className="mx-auto text-muted/60 mb-2" />
            <p className="text-[13px] font-medium text-primary">No reviews yet</p>
            <p className="text-[12px] text-muted">
              Be the first verified user to install and review this {targetType}.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-xl border border-subtle bg-app/40 space-y-2 hover:border-subtle/80 transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <StarRating value={rev.rating} readOnly size={13} />
                    <span className="text-[12px] font-semibold text-primary">
                      {rev.author.display_name || 'Anonymous User'}
                    </span>
                    {rev.author.handle && (
                      <span className="text-[11px] text-muted font-mono">
                        @{rev.author.handle}
                      </span>
                    )}
                    {rev.is_verified_installer && (
                      <Badge variant="success" className="text-[10px] gap-1 py-0 px-1.5">
                        <CheckCircle2 size={10} />
                        Verified
                      </Badge>
                    )}
                  </div>
                  <span className="text-[11px] text-muted shrink-0">
                    {formatDateTime(rev.created_at)}
                  </span>
                </div>

                {rev.title && (
                  <h4 className="text-[13px] font-semibold text-primary">{rev.title}</h4>
                )}
                {rev.comment && (
                  <p className="text-[13px] text-secondary leading-relaxed whitespace-pre-wrap">
                    {rev.comment}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
