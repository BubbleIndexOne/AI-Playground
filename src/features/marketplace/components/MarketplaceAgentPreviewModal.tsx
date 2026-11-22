/**
 * @fileoverview Pure presentation component for the Marketplace Agent Preview Dialog.
 * Shows detailed prompt instructions, capabilities, bundled tools, and embedded reviews.
 */

import { Copy, MessageSquare, Plus, Wrench } from 'lucide-react';
import React from 'react';
import { Badge, BlobbieAvatar, Button, CodeBlock, Dialog, toast } from '../../../shared/ui';
import { CommunityAgentTemplate } from '../constants/mock_constants';
import { MarketplaceReviewsSection } from './MarketplaceReviewsSection';
import { RatingBadge } from './StarRating';

interface MarketplaceAgentPreviewModalProps {
  readonly previewAgent: CommunityAgentTemplate | null;
  readonly onClose: () => void;
  readonly existingAgentNameMap: Map<string, string>;
  readonly addingAgentId: string | null;
  readonly onOpenChat: (agentId: string) => void;
  readonly onAddAgent: (e: React.MouseEvent, agent: CommunityAgentTemplate) => Promise<void>;
}

export function MarketplaceAgentPreviewModal({
  previewAgent,
  onClose,
  existingAgentNameMap,
  addingAgentId,
  onOpenChat,
  onAddAgent,
}: MarketplaceAgentPreviewModalProps) {
  if (!previewAgent) return null;

  const isAlreadyAdded = existingAgentNameMap.has(previewAgent.name.toLowerCase().trim());
  const existingId = existingAgentNameMap.get(previewAgent.name.toLowerCase().trim());

  return (
    <Dialog
      open={Boolean(previewAgent)}
      onClose={onClose}
      title={previewAgent.name}
      description={`${previewAgent.role} · by ${previewAgent.author.name} (@${previewAgent.author.handle})`}
      maxWidth="lg"
      footer={
        <div className="flex items-center justify-between w-full">
          <span className="text-[12px] text-muted">
            Category: <strong className="text-primary">{previewAgent.category}</strong>
          </span>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onClose}>
              Close
            </Button>
            {isAlreadyAdded && existingId ? (
              <Button
                variant="primary"
                size="sm"
                icon={<MessageSquare size={14} />}
                onClick={() => {
                  onClose();
                  onOpenChat(existingId);
                }}
              >
                Open Chat
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                loading={addingAgentId === previewAgent.id}
                onClick={async (e) => {
                  await onAddAgent(e, previewAgent);
                  onClose();
                }}
              >
                Add to My Agents
              </Button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-raised/40 border border-subtle">
          <div className="flex items-center gap-3">
            <BlobbieAvatar config={previewAgent.avatar} size="lg" title={previewAgent.name} />
            <div>
              <h4 className="text-[15px] font-semibold text-primary">{previewAgent.name}</h4>
              <p className="text-[13px] text-secondary">{previewAgent.description}</p>
            </div>
          </div>
          <RatingBadge
            ratingAvg={previewAgent.rating_avg ?? 0}
            ratingCount={previewAgent.rating_count ?? 0}
            size="md"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-medium text-secondary">
              System Instructions & Prompt
            </label>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(previewAgent.systemPrompt);
                toast.success('Prompt copied to clipboard');
              }}
              className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-primary transition-colors"
            >
              <Copy size={12} />
              Copy prompt
            </button>
          </div>
          <CodeBlock code={previewAgent.systemPrompt} maxHeight="200px" />
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-secondary">Capabilities & Tags</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {previewAgent.tags.map((tag) => (
              <Badge key={tag} variant="info" mono>
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {previewAgent.toolSlugs.length > 0 && (
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-secondary">
              Bundled Tools ({previewAgent.toolSlugs.length})
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {previewAgent.toolSlugs.map((slug) => (
                <Badge key={slug} variant="neutral" mono className="gap-1">
                  <Wrench size={10} />
                  {slug}
                </Badge>
              ))}
            </div>
            <p className="text-[11px] text-muted">
              These tools will automatically be added to your pool and attached to this agent.
            </p>
          </div>
        )}

        <div className="pt-2 border-t border-subtle">
          <MarketplaceReviewsSection
            targetType="agent"
            targetId={previewAgent.id}
            targetName={previewAgent.name}
            isInstalled={isAlreadyAdded}
          />
        </div>
      </div>
    </Dialog>
  );
}
