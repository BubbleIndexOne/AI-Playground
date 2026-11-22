/**
 * @fileoverview Community Marketplace discovery page.
 * Displays verified community tools and curated agent personas with full-text
 * search, category switching (Tools vs. Agents), quick adding, and workspace copying.
 * Completely declarative presentation layer consuming useMarketplacePagePresenter.
 */

import { Bot, Wrench } from 'lucide-react';
import { PageHeader } from '../../../shared/ui';
import { MarketplaceAgentGrid } from '../components/MarketplaceAgentGrid';
import { MarketplaceAgentPreviewModal } from '../components/MarketplaceAgentPreviewModal';
import { MarketplaceToolDetailModal } from '../components/MarketplaceToolDetailModal';
import { MarketplaceToolGrid } from '../components/MarketplaceToolGrid';
import { COMMUNITY_AGENTS } from '../constants/mock_constants';
import { useMarketplacePagePresenter } from '../hooks/useMarketplacePagePresenter';

export function MarketplacePage() {
  const {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    typeFilter,
    setTypeFilter,
    sortOption,
    setSortOption,
    selectedToolId,
    setSelectedToolId,
    agentSearchQuery,
    setAgentSearchQuery,
    agentCategoryFilter,
    setAgentCategoryFilter,
    previewAgent,
    setPreviewAgent,
    addingAgentId,
    isToolsLoading,
    toolsError,
    tools,
    filteredAgents,
    existingAgentNameMap,
    copyingToolId,
    togglingToolId,
    handleQuickAddToolToggle,
    handleQuickCopyTool,
    handleAddAgent,
    handleOpenAgentChat,
  } = useMarketplacePagePresenter();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Marketplace"
        description="Browse, add, and copy verified community tools and curated agents for your workspace."
      />

      {/* Primary Category Switcher: Tools vs Agents */}
      <div className="flex items-center gap-2 border-b border-subtle pb-3">
        <button
          type="button"
          onClick={() => setActiveCategory('tools')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-all ${
            activeCategory === 'tools'
              ? 'bg-accent text-white shadow-sm'
              : 'text-secondary hover:text-primary hover:bg-hover'
          }`}
        >
          <Wrench size={14} />
          <span>Tools</span>
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded-full font-mono ${
              activeCategory === 'tools'
                ? 'bg-white/20 text-white'
                : 'bg-muted/20 text-muted'
            }`}
          >
            {tools.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveCategory('agents')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium transition-all ${
            activeCategory === 'agents'
              ? 'bg-accent text-white shadow-sm'
              : 'text-secondary hover:text-primary hover:bg-hover'
          }`}
        >
          <Bot size={14} />
          <span>Agents</span>
          <span
            className={`text-[11px] px-1.5 py-0.5 rounded-full font-mono ${
              activeCategory === 'agents'
                ? 'bg-white/20 text-white'
                : 'bg-accent/20 text-accent font-semibold'
            }`}
          >
            {COMMUNITY_AGENTS.length}
          </span>
        </button>
      </div>

      {/* Tools Grid View */}
      {activeCategory === 'tools' && (
        <MarketplaceToolGrid
          tools={tools}
          isLoading={isToolsLoading}
          error={toolsError}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          typeFilter={typeFilter}
          onTypeFilterChange={setTypeFilter}
          sortOption={sortOption}
          onSortChange={setSortOption}
          onSelectTool={setSelectedToolId}
          onToggleInstall={handleQuickAddToolToggle}
          onCopyTool={handleQuickCopyTool}
          copyingToolId={copyingToolId}
          togglingToolId={togglingToolId}
          isForkPending={Boolean(copyingToolId)}
          isInstallPending={Boolean(togglingToolId)}
        />
      )}

      {/* Agents Grid View */}
      {activeCategory === 'agents' && (
        <MarketplaceAgentGrid
          filteredAgents={filteredAgents}
          agentSearchQuery={agentSearchQuery}
          onSearchChange={setAgentSearchQuery}
          agentCategoryFilter={agentCategoryFilter}
          onCategoryFilterChange={setAgentCategoryFilter}
          existingAgentNameMap={existingAgentNameMap}
          addingAgentId={addingAgentId}
          onPreviewAgent={setPreviewAgent}
          onAddAgent={handleAddAgent}
          onOpenChat={handleOpenAgentChat}
        />
      )}

      {/* Tool Detail Drawer */}
      <MarketplaceToolDetailModal
        toolIdOrSlug={selectedToolId}
        onClose={() => setSelectedToolId(null)}
      />

      {/* Agent Template Preview Dialog */}
      <MarketplaceAgentPreviewModal
        previewAgent={previewAgent}
        onClose={() => setPreviewAgent(null)}
        existingAgentNameMap={existingAgentNameMap}
        addingAgentId={addingAgentId}
        onOpenChat={handleOpenAgentChat}
        onAddAgent={handleAddAgent}
      />
    </div>
  );
}
