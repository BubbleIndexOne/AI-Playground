/**
 * @fileoverview Presenter hook for the Community Marketplace page.
 * Manages queries, search/filter state, tool installation/forking,
 * and agent workspace instantiation with bundled tool dependencies.
 */

import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../../../api/http/errors';
import { MarketplaceToolSummary } from '../../../api/types/marketplace.types';
import { ModelProvider } from '../../../domain/providers';
import { toast } from '../../../shared/ui';
import { useAgentMutations, useAgentsQuery } from '../../agents/hooks/useAgents';
import { useModelCredentials } from '../../credentials/hooks/useModelCredentials';
import { useModelPresetsQuery } from '../../presets/hooks/useModelPresets';
import {
  DEFAULT_MARKETPLACE_LIMIT,
  SortOrder,
} from '../constants/marketplace.constants';
import {
  COMMUNITY_AGENTS,
  CommunityAgentTemplate,
} from '../constants/mock_constants';
import {
  useMarketplaceMutations,
  useMarketplaceToolsQuery,
} from './useMarketplace';

export function useMarketplacePagePresenter() {
  const navigate = useNavigate();

  // Top level category switcher: Tools vs Agents
  const [activeCategory, setActiveCategory] = useState<'tools' | 'agents'>('tools');

  // Tools state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'client' | 'mcp' | ''>('');
  const [sortOption, setSortOption] = useState<SortOrder>('popular');
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);

  // Agents state
  const [agentSearchQuery, setAgentSearchQuery] = useState('');
  const [agentCategoryFilter, setAgentCategoryFilter] = useState('All categories');
  const [previewAgent, setPreviewAgent] = useState<CommunityAgentTemplate | null>(null);
  const [addingAgentId, setAddingAgentId] = useState<string | null>(null);

  // Queries and mutations
  const {
    data: marketplaceData,
    isLoading: isToolsLoading,
    error: toolsError,
  } = useMarketplaceToolsQuery({
    q: searchQuery.trim() || undefined,
    type: typeFilter || undefined,
    sort: sortOption,
    limit: DEFAULT_MARKETPLACE_LIMIT,
  });

  const { data: userAgents } = useAgentsQuery();
  const { data: presets } = useModelPresetsQuery();
  const { data: credentials } = useModelCredentials();
  const { saveAgentMutation } = useAgentMutations();
  const { installMutation, uninstallMutation, forkMutation } =
    useMarketplaceMutations();

  const [copyingToolId, setCopyingToolId] = useState<string | null>(null);
  const [togglingToolId, setTogglingToolId] = useState<string | null>(null);

  const tools = marketplaceData?.tools ?? [];

  // Map user agents by lowercase name for instant duplicate/installed detection
  const existingAgentNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of userAgents ?? []) {
      map.set(a.name.toLowerCase().trim(), a.id);
    }
    return map;
  }, [userAgents]);

  const handleQuickAddToolToggle = async (
    e: React.MouseEvent,
    tool: MarketplaceToolSummary
  ) => {
    e.stopPropagation();
    setTogglingToolId(tool.id);
    try {
      if (tool.is_installed) {
        await uninstallMutation.mutateAsync(tool.id);
        toast.info('Tool removed', `Removed ${tool.name} from your pool.`);
      } else {
        await installMutation.mutateAsync({ id: tool.id });
        toast.success('Tool added', `Pinned ${tool.name} to your pool.`);
      }
    } catch (err) {
      toast.error('Action failed', err instanceof Error ? err.message : String(err));
    } finally {
      setTogglingToolId(null);
    }
  };

  const handleQuickCopyTool = async (
    e: React.MouseEvent,
    tool: MarketplaceToolSummary
  ) => {
    e.stopPropagation();
    if (tool.is_mcp_hosted || !tool.allow_client_execution) {
      toast.info(
        'Protected tool',
        'Protected MCP server tools cannot be copied to client workspace.'
      );
      return;
    }

    setCopyingToolId(tool.id);
    try {
      const res = await forkMutation.mutateAsync(tool.id);
      toast.success('Tool copied', `Copied ${res.tool.name} into your workspace.`);
      navigate(`/tools/${res.tool.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        toast.error('Copying forbidden', 'Protected server tools cannot be copied.');
        return;
      }
      toast.error('Copy failed', err instanceof Error ? err.message : String(err));
    } finally {
      setCopyingToolId(null);
    }
  };

  const handleAddAgent = async (
    e: React.MouseEvent,
    template: CommunityAgentTemplate
  ) => {
    e.stopPropagation();
    setAddingAgentId(template.id);
    try {
      const savedProviders = new Set((credentials ?? []).map((c) => c.provider));
      const defaultPreset =
        presets?.find((p) => savedProviders.has(p.provider as ModelProvider)) ??
        presets?.[0];
      const modelPresetId = defaultPreset?.id ?? '';

      // Auto-install uninstalled required tools and attach to agent
      const attachedTools: Array<{ toolId: string; pinnedVersion: number | null }> = [];
      let newlyInstalledCount = 0;

      for (const slug of template.toolSlugs) {
        const matchedTool = tools.find(
          (t) =>
            t.name.toLowerCase() === slug.toLowerCase() ||
            t.id.toLowerCase() === slug.toLowerCase()
        );
        if (matchedTool) {
          if (!matchedTool.is_installed) {
            try {
              await installMutation.mutateAsync({ id: matchedTool.id });
              matchedTool.is_installed = true;
              newlyInstalledCount++;
            } catch {
              // Ignore if already installed or handled concurrently
              matchedTool.is_installed = true;
            }
          }
          attachedTools.push({
            toolId: matchedTool.id,
            pinnedVersion: 1,
          });
        }
      }

      const created = await saveAgentMutation.mutateAsync({
        name: template.name,
        description: template.description,
        systemPrompt: template.systemPrompt,
        avatar: template.avatar,
        modelPresetId,
        attachedTools,
        attachedConnectors: [],
      });

      toast.success(
        'Agent added',
        newlyInstalledCount > 0
          ? `Added "${template.name}" and installed ${newlyInstalledCount} bundled tool(s).`
          : `Added "${template.name}" with ${attachedTools.length} tool(s) attached.`
      );
      if (created?.id) {
        navigate(`/chat?agentId=${created.id}`);
      }
    } catch (err) {
      toast.error(
        'Failed to add agent',
        err instanceof Error ? err.message : String(err)
      );
    } finally {
      setAddingAgentId(null);
    }
  };

  // Filtered community agents
  const filteredAgents = useMemo(() => {
    return COMMUNITY_AGENTS.filter((agent) => {
      if (
        agentCategoryFilter !== 'All categories' &&
        agent.category !== agentCategoryFilter
      ) {
        return false;
      }
      if (agentSearchQuery.trim()) {
        const query = agentSearchQuery.toLowerCase();
        const matchesName = agent.name.toLowerCase().includes(query);
        const matchesRole = agent.role.toLowerCase().includes(query);
        const matchesDesc = agent.description.toLowerCase().includes(query);
        const matchesTags = agent.tags.some((t) => t.toLowerCase().includes(query));
        return matchesName || matchesRole || matchesDesc || matchesTags;
      }
      return true;
    });
  }, [agentSearchQuery, agentCategoryFilter]);

  const handleOpenAgentChat = (agentId: string) => {
    navigate(`/chat?agentId=${agentId}`);
  };

  return {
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
    navigate,
  };
}
