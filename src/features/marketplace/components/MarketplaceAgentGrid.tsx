/**
 * @fileoverview Pure presentation component for the Marketplace Agents Grid.
 * Displays curated community agent personas, categories, interactive previews,
 * rating badges, and one-click workspace addition / chat routing.
 */

import { Bot, Eye, MessageSquare, Plus, Search, Sparkles, Wrench } from 'lucide-react';
import React from 'react';
import { Badge, BlobbieAvatar, Button, Card, EmptyState, Input, Tooltip } from '../../../shared/ui';
import { AGENT_CATEGORY_CHIPS } from '../constants/marketplace.constants';
import { CommunityAgentTemplate } from '../constants/mock_constants';
import { RatingBadge } from './StarRating';

interface MarketplaceAgentGridProps {
  readonly filteredAgents: readonly CommunityAgentTemplate[];
  readonly agentSearchQuery: string;
  readonly onSearchChange: (value: string) => void;
  readonly agentCategoryFilter: string;
  readonly onCategoryFilterChange: (category: string) => void;
  readonly existingAgentNameMap: Map<string, string>;
  readonly addingAgentId: string | null;
  readonly onPreviewAgent: (agent: CommunityAgentTemplate) => void;
  readonly onAddAgent: (e: React.MouseEvent, agent: CommunityAgentTemplate) => void;
  readonly onOpenChat: (agentId: string) => void;
}

export function MarketplaceAgentGrid({
  filteredAgents,
  agentSearchQuery,
  onSearchChange,
  agentCategoryFilter,
  onCategoryFilterChange,
  existingAgentNameMap,
  addingAgentId,
  onPreviewAgent,
  onAddAgent,
  onOpenChat,
}: MarketplaceAgentGridProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Agent Search and Category Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={agentSearchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search agents by role, skill, prompt keywords…"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {AGENT_CATEGORY_CHIPS.map((cat) => {
            const active = agentCategoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onCategoryFilterChange(cat)}
                className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                  active
                    ? 'bg-accent text-white'
                    : 'text-secondary hover:text-primary hover:bg-hover'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filteredAgents.length === 0 ? (
        <EmptyState
          icon={<Bot className="w-5 h-5" />}
          title="No agents found"
          description="Try adjusting your search query or category filter."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAgents.map((template) => {
            const existingId = existingAgentNameMap.get(template.name.toLowerCase().trim());
            const isAlreadyAdded = Boolean(existingId);
            const isAdding = addingAgentId === template.id;

            return (
              <Card
                key={template.id}
                interactive
                onClick={() => onPreviewAgent(template)}
                className="flex flex-col justify-between gap-4 p-4 hover:border-accent/40 transition-all cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BlobbieAvatar
                        config={template.avatar}
                        size="md"
                        title={template.name}
                      />
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-semibold text-primary truncate group-hover:text-accent transition-colors">
                          {template.name}
                        </h3>
                        <div className="text-[11px] text-muted truncate">
                          {template.role} · <span className="font-mono">@{template.author.handle}</span>
                        </div>
                      </div>
                    </div>

                    <Badge variant="neutral" mono className="text-[10px]">
                      {template.category}
                    </Badge>
                  </div>

                  <p className="text-[13px] text-secondary line-clamp-3 min-h-[54px]">
                    {template.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {template.toolSlugs.length > 0 && (
                      <Badge variant="neutral" mono className="text-[10px] gap-1">
                        <Wrench size={9} />
                        {template.toolSlugs.length}{' '}
                        {template.toolSlugs.length === 1 ? 'tool' : 'tools'}
                      </Badge>
                    )}
                    {template.tags.map((tag) => (
                      <Badge key={tag} variant="info" mono className="text-[10px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-subtle">
                  <div className="flex items-center gap-2.5 text-[12px] text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles size={12} className="text-accent" />
                      {template.addCount} uses
                    </span>
                    <RatingBadge
                      ratingAvg={template.rating_avg ?? 0}
                      ratingCount={template.rating_count ?? 0}
                      size="sm"
                    />
                    {isAlreadyAdded && (
                      <Badge variant="success" className="text-[11px]">
                        Added
                      </Badge>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Tooltip content="Preview agent instructions & prompt">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        icon={<Eye size={13} />}
                        onClick={() => onPreviewAgent(template)}
                      >
                        Preview
                      </Button>
                    </Tooltip>

                    {isAlreadyAdded ? (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        icon={<MessageSquare size={13} />}
                        onClick={() => {
                          if (existingId) onOpenChat(existingId);
                        }}
                      >
                        Chat
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        icon={<Plus size={13} />}
                        loading={isAdding}
                        onClick={(e) => onAddAgent(e, template)}
                      >
                        Add
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
