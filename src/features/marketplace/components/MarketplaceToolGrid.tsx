/**
 * @fileoverview Pure presentation component for the Marketplace Tools Grid.
 * Displays community tools with search, category chips, sort selector,
 * interactive rating badges, and quick-add / copy workspace actions.
 */

import { Check, Copy, Download, Plug, Plus, Search, SlidersHorizontal, Store, User } from 'lucide-react';
import React from 'react';
import { MarketplaceToolSummary } from '../../../api/types/marketplace.types';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import { Badge, Button, Card, CardGridSkeleton, EmptyState, Input, Select, Tooltip } from '../../../shared/ui';
import { SORT_OPTIONS, SortOrder, TYPE_CHIPS } from '../constants/marketplace.constants';
import { RatingBadge } from './StarRating';

interface MarketplaceToolGridProps {
  readonly tools: readonly MarketplaceToolSummary[];
  readonly isLoading: boolean;
  readonly error: unknown;
  readonly searchQuery: string;
  readonly onSearchChange: (value: string) => void;
  readonly typeFilter: 'client' | 'mcp' | '';
  readonly onTypeFilterChange: (type: 'client' | 'mcp' | '') => void;
  readonly sortOption: SortOrder;
  readonly onSortChange: (sort: SortOrder) => void;
  readonly onSelectTool: (id: string) => void;
  readonly onToggleInstall: (e: React.MouseEvent, tool: MarketplaceToolSummary) => void;
  readonly onCopyTool: (e: React.MouseEvent, tool: MarketplaceToolSummary) => void;
  readonly copyingToolId: string | null;
  readonly togglingToolId: string | null;
  readonly isForkPending: boolean;
  readonly isInstallPending: boolean;
}

export function MarketplaceToolGrid({
  tools,
  isLoading,
  error,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  sortOption,
  onSortChange,
  onSelectTool,
  onToggleInstall,
  onCopyTool,
  copyingToolId,
  togglingToolId,
  isForkPending,
  isInstallPending,
}: MarketplaceToolGridProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      {/* Tools Filter and Search Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tools by name, description, tags…"
            className="pl-9"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 rounded-lg border border-subtle bg-card p-1">
            {TYPE_CHIPS.map((chip) => {
              const active = typeFilter === chip.value;
              return (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => onTypeFilterChange(chip.value)}
                  className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${
                    active
                      ? 'bg-accent text-white'
                      : 'text-secondary hover:text-primary hover:bg-hover'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 text-[12px] text-secondary">
            <SlidersHorizontal size={13} className="text-muted" />
            <Select
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOrder)}
              className="w-28 text-[12px]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </div>

      {Boolean(error) && <ErrorBanner error={error} title="Failed to load marketplace tools" />}

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : tools.length === 0 ? (
        <EmptyState
          icon={<Store className="w-5 h-5" />}
          title="No marketplace tools found"
          description={
            searchQuery || typeFilter
              ? 'Try adjusting your search criteria or filters.'
              : 'Verified public tools will appear here once published.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => {
            const canCopy = tool.allow_client_execution && !tool.is_mcp_hosted;
            return (
              <Card
                key={tool.id}
                interactive
                onClick={() => onSelectTool(tool.id)}
                className="flex flex-col justify-between gap-4 p-4 hover:border-accent/40 transition-all cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-primary truncate">
                        {tool.name}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted truncate mt-0.5">
                        <User size={11} className="shrink-0" />
                        <span>{tool.author.display_name}</span>
                        {tool.author.handle && (
                          <span className="font-mono">(@{tool.author.handle})</span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Badge variant={tool.type === 'client' ? 'neutral' : 'info'} mono>
                        {tool.type.toUpperCase()}
                      </Badge>
                      {tool.is_mcp_hosted && <Badge variant="success">MCP</Badge>}
                    </div>
                  </div>

                  <p className="text-[13px] text-secondary line-clamp-2 min-h-[38px]">
                    {tool.description || 'No description provided.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {tool.capabilities.map((cap) => (
                      <Badge key={cap} variant="info" mono>
                        {cap}
                      </Badge>
                    ))}
                    {tool.requires_connector && (
                      <Badge
                        variant={tool.has_connector_configured ? 'neutral' : 'warning'}
                        className="gap-1"
                      >
                        <Plug size={10} />
                        {tool.requires_connector}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-subtle">
                  <div className="flex items-center gap-2.5 text-[12px] text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Download size={12} />
                      {tool.install_count}
                    </span>
                    <RatingBadge
                      ratingAvg={tool.rating_avg ?? 0}
                      ratingCount={tool.rating_count ?? 0}
                      size="sm"
                    />
                    {tool.is_installed && (
                      <Badge variant="success" className="text-[11px]">
                        Added
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {canCopy && (
                      <Tooltip content="Make an editable copy in your workspace">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          icon={<Copy size={13} />}
                          loading={isForkPending && copyingToolId === tool.id}
                          disabled={isForkPending && copyingToolId !== tool.id}
                          onClick={(e) => onCopyTool(e, tool)}
                        >
                          Copy
                        </Button>
                      </Tooltip>
                    )}

                    <Button
                      type="button"
                      variant={tool.is_installed ? 'secondary' : 'primary'}
                      size="sm"
                      icon={
                        tool.is_installed ? (
                          <Check size={13} className="text-success" />
                        ) : (
                          <Plus size={13} />
                        )
                      }
                      loading={isInstallPending && togglingToolId === tool.id}
                      disabled={isInstallPending && togglingToolId !== tool.id}
                      onClick={(e) => onToggleInstall(e, tool)}
                    >
                      {tool.is_installed ? 'Added' : 'Add'}
                    </Button>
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
