/**
 * @fileoverview Review submission form and verified installer gate
 * for marketplace community reviews.
 */

import { Edit2, Send, ShieldCheck, Star, Trash2, X } from 'lucide-react';
import { FormEvent } from 'react';
import { MarketplaceReviewItem } from '../../../api/types/marketplaceReviews.types';
import { Button, Input, Textarea } from '../../../shared/ui';
import {
  MAX_REVIEW_COMMENT_LENGTH,
  MAX_REVIEW_TITLE_LENGTH,
} from '../constants/marketplace.constants';
import { StarRating } from './StarRating';

interface MarketplaceReviewFormProps {
  readonly targetType: string;
  readonly targetName: string;
  readonly isInstalled: boolean;
  readonly isEditing: boolean;
  readonly myReview: MarketplaceReviewItem | null;
  readonly rating: number;
  readonly title: string;
  readonly comment: string;
  readonly isSubmitting: boolean;
  readonly isDeleting: boolean;
  readonly onRatingChange: (rating: number) => void;
  readonly onTitleChange: (title: string) => void;
  readonly onCommentChange: (comment: string) => void;
  readonly onStartEdit: () => void;
  readonly onCancelEdit: () => void;
  readonly onSubmit: (e: FormEvent) => void;
  readonly onDelete: () => void;
}

export function MarketplaceReviewForm({
  targetType,
  targetName: _targetName,
  isInstalled,
  isEditing,
  myReview,
  rating,
  title,
  comment,
  isSubmitting,
  isDeleting,
  onRatingChange,
  onTitleChange,
  onCommentChange,
  onStartEdit,
  onCancelEdit,
  onSubmit,
  onDelete,
}: MarketplaceReviewFormProps) {
  if (!isInstalled) {
    return (
      <div className="rounded-xl border border-subtle bg-app p-4">
        <div className="flex items-center gap-2.5 text-[12px] text-secondary">
          <ShieldCheck size={16} className="text-muted shrink-0" />
          <span>
            Verified installation required: Add this {targetType} to your workspace before
            submitting a review.
          </span>
        </div>
      </div>
    );
  }

  if (!isEditing && myReview) {
    return (
      <div className="rounded-xl border border-subtle bg-app p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <span className="text-[11px] font-semibold text-accent uppercase tracking-wider block">
              Your Review
            </span>
            <div className="flex items-center gap-2">
              <StarRating value={myReview.rating} readOnly size={13} />
              {myReview.title && (
                <strong className="text-[13px] text-primary truncate">
                  {myReview.title}
                </strong>
              )}
            </div>
            {myReview.comment && (
              <p className="text-[12px] text-secondary line-clamp-2">
                {myReview.comment}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={<Edit2 size={12} />}
              onClick={onStartEdit}
            >
              Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 size={12} />}
              loading={isDeleting}
              onClick={onDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!isEditing) {
    return (
      <div className="rounded-xl border border-subtle bg-app p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-[13px] font-medium text-primary block">
              Have you tested this {targetType}?
            </span>
            <span className="text-[12px] text-muted">
              Help the community by leaving your rating and feedback.
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            icon={<Star size={13} className="fill-white" />}
            onClick={onStartEdit}
          >
            Write a review
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-subtle bg-app p-4">
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-primary">
            {myReview ? 'Edit Your Review' : 'Write a Review'}
          </span>
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-muted hover:text-primary p-1 rounded-md"
            aria-label="Cancel editing"
          >
            <X size={14} />
          </button>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-secondary block">
            Rating (1 to 5 stars)
          </label>
          <StarRating value={rating} onChange={onRatingChange} size={22} />
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-secondary block">
            Headline (optional)
          </label>
          <Input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            maxLength={MAX_REVIEW_TITLE_LENGTH}
            placeholder="e.g. Invaluable helper, works flawlessly"
            className="text-[13px]"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-secondary">
            <span>Feedback & details (optional)</span>
            <span className="font-mono text-muted">
              {comment.length}/{MAX_REVIEW_COMMENT_LENGTH}
            </span>
          </div>
          <Textarea
            value={comment}
            onChange={(e) => onCommentChange(e.target.value)}
            maxLength={MAX_REVIEW_COMMENT_LENGTH}
            rows={3}
            placeholder="Share details about performance, edge cases, or how you configured it..."
            className="text-[13px]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button variant="secondary" size="sm" onClick={onCancelEdit}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={<Send size={12} />}
            loading={isSubmitting}
          >
            {myReview ? 'Update review' : 'Submit review'}
          </Button>
        </div>
      </form>
    </div>
  );
}
