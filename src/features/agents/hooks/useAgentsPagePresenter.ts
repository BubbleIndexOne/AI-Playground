/**
 * @fileoverview Presenter hook managing agents page state, import/export operations,
 * duplication, and deletion.
 */

import { useMemo, useState } from 'react';
import { toast } from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';
import { useModelCredentials } from '../../credentials/hooks/useModelCredentials';
import { useModelPresetsQuery } from '../../presets/hooks/useModelPresets';
import { agentsService } from '../services/agents.service';
import { useAgentMutations, useAgentsQuery } from './useAgents';

function downloadJson(json: string, filename: string) {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function useAgentsPagePresenter() {
  const { data: agents, isLoading, error } = useAgentsQuery();
  const hasAgents = Boolean(agents && agents.length > 0);
  const { data: presets } = useModelPresetsQuery(undefined, hasAgents);
  const { data: credentials } = useModelCredentials(hasAgents);
  const { saveAgentMutation, deleteAgentMutation, importAgentsMutation } =
    useAgentMutations();

  const [formOpen, setFormOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<AgentRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AgentRecord | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState('');
  const [expandedDetails, setExpandedDetails] = useState<Set<string>>(new Set());

  const savedProviders = useMemo(
    () => new Set((credentials ?? []).map((c) => c.provider)),
    [credentials]
  );

  const toggleDetails = (agentId: string) => {
    setExpandedDetails((prev) => {
      const next = new Set(prev);
      if (next.has(agentId)) {
        next.delete(agentId);
      } else {
        next.add(agentId);
      }
      return next;
    });
  };

  const handleExportAll = async () => {
    const json = await agentsService.exportAll();
    downloadJson(json, 'agents.json');
    toast.success('Exported all agents');
  };

  const handleExportSingle = (agent: AgentRecord) => {
    downloadJson(
      JSON.stringify(agent, null, 2),
      `${agent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`
    );
    toast.success(`Exported "${agent.name}"`);
  };

  const handleDuplicate = async (agent: AgentRecord) => {
    await saveAgentMutation.mutateAsync({
      name: `${agent.name} (Copy)`,
      description: agent.description,
      systemPrompt: agent.systemPrompt,
      modelPresetId: agent.modelPresetId,
      attachedTools: agent.attachedTools,
      attachedConnectors: agent.attachedConnectors,
    });
    toast.success(`Duplicated "${agent.name}"`);
  };

  const handleImportJson = async () => {
    if (!importJsonText.trim()) return;
    try {
      const imported = await importAgentsMutation.mutateAsync(importJsonText);
      toast.success(`Imported ${imported.length} agent(s)`);
      setImportJsonText('');
      setImportModalOpen(false);
    } catch (err) {
      toast.error(
        'Import failed',
        err instanceof Error ? err.message : undefined
      );
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await deleteAgentMutation.mutateAsync(deleteTarget.id);
    toast.success(`Deleted "${deleteTarget.name}"`);
    setDeleteTarget(null);
  };

  return {
    agents,
    isLoading,
    error,
    hasAgents,
    presets,
    savedProviders,
    formOpen,
    setFormOpen,
    editingAgent,
    setEditingAgent,
    deleteTarget,
    setDeleteTarget,
    importModalOpen,
    setImportModalOpen,
    importJsonText,
    setImportJsonText,
    expandedDetails,
    toggleDetails,
    handleExportAll,
    handleExportSingle,
    handleDuplicate,
    handleImportJson,
    handleConfirmDelete,
    isImporting: importAgentsMutation.isPending,
    importError: importAgentsMutation.error,
    isDeleting: deleteAgentMutation.isPending,
  };
}
