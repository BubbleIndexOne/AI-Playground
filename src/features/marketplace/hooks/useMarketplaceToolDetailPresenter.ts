/**
 * @fileoverview Presenter hook for the Marketplace Tool Detail Modal / Drawer.
 * Encapsulates version selection, install/uninstall/fork actions, moderation reporting,
 * and agent attachment mutations.
 */

import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../../../api/http/errors';
import { toast } from '../../../shared/ui';
import { useAgentMutations, useAgentsQuery } from '../../agents/hooks/useAgents';
import {
  useMarketplaceMutations,
  useMarketplaceToolDetailQuery,
} from './useMarketplace';

export function useMarketplaceToolDetailPresenter(
  toolIdOrSlug: string | null,
  onClose: () => void
) {
  const navigate = useNavigate();
  const { data: detailData, isLoading, error } =
    useMarketplaceToolDetailQuery(toolIdOrSlug);
  const { data: agents } = useAgentsQuery();
  const { attachToolMutation } = useAgentMutations();
  const { installMutation, uninstallMutation, forkMutation } =
    useMarketplaceMutations();

  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [pinnedVersionToAttach, setPinnedVersionToAttach] = useState<string>('');
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [selectedInstallVersionId, setSelectedInstallVersionId] = useState<string>('');

  const tool = detailData?.tool;
  const currentVersion = tool?.current_version;
  const allVersions = tool?.versions ?? [];

  const isUpdateAvailable =
    Boolean(tool?.is_installed) &&
    typeof tool?.pinned_version_number === 'number' &&
    typeof currentVersion?.version_number === 'number' &&
    tool.pinned_version_number < currentVersion.version_number;

  const canFork = Boolean(tool?.allow_client_execution && !tool?.is_mcp_hosted);

  const handleInstall = async (versionId?: string) => {
    if (!tool) return;
    try {
      await installMutation.mutateAsync({
        id: tool.id,
        input: versionId ? { version_id: versionId } : undefined,
      });
      toast.success('Tool added', `Pinned ${tool.name} to your active tool pool.`);
    } catch (err) {
      toast.error('Failed to add tool', err instanceof Error ? err.message : String(err));
    }
  };

  const handleUninstall = async () => {
    if (!tool) return;
    try {
      await uninstallMutation.mutateAsync(tool.id);
      toast.info('Tool removed', `Removed ${tool.name} from your pool.`);
    } catch (err) {
      toast.error('Failed to remove tool', err instanceof Error ? err.message : String(err));
    }
  };

  const handleFork = async () => {
    if (!tool) return;
    if (!canFork) {
      toast.info('Copying prohibited', 'Protected MCP server tools cannot be copied.');
      return;
    }

    try {
      const response = await forkMutation.mutateAsync(tool.id);
      toast.success('Tool copied', `Created "${response.tool.name}" in your workspace.`);
      onClose();
      navigate(`/tools/${response.tool.id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        toast.error('Copying forbidden', 'Protected server tools cannot be copied to client workspace.');
        return;
      }
      toast.error('Copy failed', err instanceof Error ? err.message : String(err));
    }
  };

  const handleAttachToAgent = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAgentId || !tool) return;
    await attachToolMutation.mutateAsync({
      agentId: selectedAgentId,
      toolId: tool.id,
      pinnedVersion: pinnedVersionToAttach ? Number(pinnedVersionToAttach) : null,
    });
    const agentName =
      agents?.find((a) => a.id === selectedAgentId)?.name ?? 'Agent';
    toast.success(
      'Tool added to agent',
      `Attached "${tool.name}"${pinnedVersionToAttach ? ` (v${pinnedVersionToAttach})` : ''} to ${agentName}.`
    );
  };

  return {
    tool,
    currentVersion,
    allVersions,
    isLoading,
    error,
    agents,
    isUpdateAvailable,
    canFork,
    selectedAgentId,
    setSelectedAgentId,
    pinnedVersionToAttach,
    setPinnedVersionToAttach,
    reportDialogOpen,
    setReportDialogOpen,
    selectedInstallVersionId,
    setSelectedInstallVersionId,
    handleInstall,
    handleUninstall,
    handleFork,
    handleAttachToAgent,
    isInstallPending: installMutation.isPending,
    isUninstallPending: uninstallMutation.isPending,
    isForkPending: forkMutation.isPending,
    isAttachPending: attachToolMutation.isPending,
  };
}
