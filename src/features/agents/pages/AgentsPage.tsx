/**
 * @fileoverview Agents management page displaying configured digital teammates,
 * creation drawers, JSON import/export, and delete confirmations.
 */

import { Bot, Download, Plus, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Button,
  CardGridSkeleton,
  ConfirmDialog,
  Dialog,
  DropdownMenu,
  EmptyState,
  PageHeader,
  Textarea,
} from '../../../shared/ui';
import { AgentCard } from '../components/AgentCard';
import { AgentFormModal } from '../components/AgentFormModal';
import { useAgentsPagePresenter } from '../hooks/useAgentsPagePresenter';

export function AgentsPage() {
  const navigate = useNavigate();
  const {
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
    isImporting,
    importError,
    isDeleting,
  } = useAgentsPagePresenter();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agents"
        description="Combine a system prompt, model preset, tools, and connectors. Agents are saved in this browser."
        actions={
          <>
            <DropdownMenu
              items={[
                {
                  label: 'Import JSON',
                  icon: <Upload size={14} />,
                  onClick: () => setImportModalOpen(true),
                },
                {
                  label: 'Export all JSON',
                  icon: <Download size={14} />,
                  disabled: !hasAgents,
                  onClick: handleExportAll,
                },
              ]}
              trigger={
                <Button variant="secondary" size="md">
                  Import / Export
                </Button>
              }
            />
            {hasAgents && (
              <Button
                variant="primary"
                size="md"
                icon={<Plus size={16} />}
                onClick={() => {
                  setEditingAgent(null);
                  setFormOpen(true);
                }}
              >
                New agent
              </Button>
            )}
          </>
        }
      />

      {error && <ErrorBanner error={error} />}

      {isLoading ? (
        <CardGridSkeleton count={4} />
      ) : !hasAgents ? (
        <EmptyState
          icon={<Bot size={20} />}
          title="No agents yet"
          description="Create an agent with custom instructions, a model preset, and tools to start chatting."
          actionLabel="Create agent"
          onAction={() => {
            setEditingAgent(null);
            setFormOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agents!.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              presets={presets}
              savedProviders={savedProviders}
              isDetailsOpen={expandedDetails.has(agent.id)}
              onToggleDetails={toggleDetails}
              onSelectChat={(id) => navigate(`/chat?agentId=${id}`)}
              onEdit={(a) => {
                setEditingAgent(a);
                setFormOpen(true);
              }}
              onDuplicate={handleDuplicate}
              onExportSingle={handleExportSingle}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <AgentFormModal
        open={formOpen}
        initialAgent={editingAgent}
        onClose={() => setFormOpen(false)}
      />

      <Dialog
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        title="Import agents from JSON"
        description="Paste an exported agent JSON object or array."
        maxWidth="lg"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setImportModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              loading={isImporting}
              onClick={handleImportJson}
            >
              Import agents
            </Button>
          </>
        }
      >
        {importError && <ErrorBanner error={importError} />}
        <Textarea
          mono
          rows={8}
          value={importJsonText}
          onChange={(e) => setImportJsonText(e.target.value)}
          placeholder='[{"name": "Research Agent", "systemPrompt": "..."}]'
        />
      </Dialog>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete "${deleteTarget?.name ?? ''}"?`}
        description="This agent will be removed from this browser."
        confirmLabel="Delete agent"
        isDestructive
        isPending={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
