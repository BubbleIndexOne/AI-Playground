/**
 * @fileoverview Pure presentation drawer inspecting persona identity, instructions, and credentials.
 */

import { ModelPreset } from '../../../api/types/modelPresets.types';
import { ModelProvider } from '../../../domain/providers';
import { Badge, BlobbieAvatar, Drawer } from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';

interface ChatInspectorDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly selectedAgent: AgentRecord | null;
  readonly activePreset: ModelPreset | null;
  readonly maxIterations: number;
  readonly onMaxIterationsChange: (n: number) => void;
  readonly hasVaultKey: boolean;
  readonly hasActiveSessionKey: boolean;
  readonly presetProvider: ModelProvider | null;
}

export function ChatInspectorDrawer({
  open,
  onClose,
  selectedAgent,
  activePreset,
  maxIterations,
  onMaxIterationsChange,
  hasVaultKey,
  hasActiveSessionKey,
  presetProvider,
}: ChatInspectorDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Agent Persona & Execution Settings"
      description="Inspect persona identity, instructions, credentials, and parameters."
      width="lg"
    >
      <div className="space-y-6">
        {/* Avatar Hero */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-app border border-subtle">
          <BlobbieAvatar
            config={selectedAgent?.avatar ?? selectedAgent?.name}
            size={80}
            interactive={true}
            title="Click to bounce"
          />
          <div className="space-y-1 min-w-0">
            <h3 className="text-[16px] font-semibold text-primary truncate">
              {selectedAgent?.name}
            </h3>
            <p className="text-[12px] text-secondary">
              {selectedAgent?.description || 'No role description provided.'}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Badge variant="neutral">
                Created{' '}
                {new Date(selectedAgent?.createdAt ?? '').toLocaleDateString()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Reasoning Steps */}
        <div className="space-y-2">
          <h4 className="text-[13px] font-semibold text-primary">
            Execution Control
          </h4>
          <div className="flex items-center justify-between p-3 rounded-xl border border-subtle bg-app">
            <div>
              <span className="text-[13px] font-medium text-primary block">
                Max Reasoning Steps
              </span>
              <span className="text-[11px] text-secondary">
                Maximum tool iterations allowed per chat turn
              </span>
            </div>
            <input
              type="number"
              min={1}
              max={15}
              value={maxIterations}
              onChange={(e) =>
                onMaxIterationsChange(Math.max(1, Number(e.target.value) || 5))
              }
              className="w-16 h-8 rounded-md border border-subtle bg-card px-2 text-center font-mono text-[13px] text-primary"
            />
          </div>
        </div>

        {/* Working Instructions */}
        <div className="space-y-2">
          <h4 className="text-[13px] font-semibold text-primary">
            Working Instructions (System Prompt)
          </h4>
          <div className="p-3.5 rounded-xl border border-subtle bg-app text-[12px] font-mono whitespace-pre-wrap text-secondary max-h-52 overflow-y-auto leading-relaxed">
            {selectedAgent?.systemPrompt}
          </div>
        </div>

        {/* Cognitive Engine & Credentials */}
        <div className="space-y-2">
          <h4 className="text-[13px] font-semibold text-primary">
            Cognitive Engine & Authentication
          </h4>
          <div className="p-3 rounded-xl border border-subtle bg-app space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-secondary">Model Architecture:</span>
              <span className="font-mono text-primary font-medium">
                {activePreset
                  ? `${activePreset.provider} · ${activePreset.model_id}`
                  : 'Default model'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-secondary">API Key Status:</span>
              <span>
                {hasVaultKey ? (
                  <Badge variant="success">Vault Key Verified</Badge>
                ) : hasActiveSessionKey ? (
                  <Badge variant="info">Session Key Active</Badge>
                ) : presetProvider ? (
                  <Badge variant="warning">No Key Configured</Badge>
                ) : (
                  <Badge variant="neutral">Not Required</Badge>
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Drawer>
  );
}
