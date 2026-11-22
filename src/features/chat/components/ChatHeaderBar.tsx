/**
 * @fileoverview Pure presentation component for the Chat Header Bar.
 * Displays agent identity, model preset info, credential attention pill,
 * and tools drawer inspection trigger.
 */

import { AlertTriangle, ChevronDown, Wrench } from 'lucide-react';
import { ModelPreset } from '../../../api/types/modelPresets.types';
import { getProviderDisplayName, ModelProvider } from '../../../domain/providers';
import { hasProviderNeedsAttention } from '../../../runtime/providers/sessionKeyStore';
import { BlobbieAvatar } from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';

interface ChatHeaderBarProps {
  readonly selectedAgent: AgentRecord | null;
  readonly activePreset: ModelPreset | null;
  readonly isUsingDefaultPreset: boolean;
  readonly presetProvider: ModelProvider | null;
  readonly hasVaultKey: boolean;
  readonly hasActiveSessionKey: boolean;
  readonly resolvedToolsCount: number;
  readonly isComposerFocused: boolean;
  readonly isPresetsLoading?: boolean;
  readonly onOpenInspector: () => void;
  readonly onOpenToolsDrawer: () => void;
  readonly onRequestConfigureKey: (provider: ModelProvider) => void;
}

export function ChatHeaderBar({
  selectedAgent,
  activePreset,
  isUsingDefaultPreset,
  presetProvider,
  hasVaultKey,
  hasActiveSessionKey,
  resolvedToolsCount,
  isComposerFocused,
  isPresetsLoading,
  onOpenInspector,
  onOpenToolsDrawer,
  onRequestConfigureKey,
}: ChatHeaderBarProps) {
  const needsAttention =
    presetProvider &&
    (hasProviderNeedsAttention(presetProvider) ||
      (!hasVaultKey && !hasActiveSessionKey));

  return (
    <div className="px-5 py-3 border-b border-subtle flex flex-wrap items-center justify-between gap-3 bg-raised/30 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <BlobbieAvatar
          config={selectedAgent?.avatar ?? selectedAgent?.name}
          size="md"
          gazeFocus={isComposerFocused ? 'down' : 'cursor'}
          onClick={onOpenInspector}
          title="Click to view Persona Details"
        />
        <button
          type="button"
          onClick={onOpenInspector}
          className="text-left cursor-pointer hover:opacity-85 transition-opacity min-w-0"
          title="Click to view Persona Details"
        >
          <div className="text-[14px] font-semibold text-primary truncate leading-tight">
            {selectedAgent?.name ?? 'Select an Agent'}
          </div>
          <div className="text-[11px] text-secondary truncate flex items-center gap-1.5 mt-0.5">
            <span>
              {activePreset
                ? `${activePreset.provider} · ${activePreset.model_id}${isUsingDefaultPreset ? ' (default)' : ''}`
                : isPresetsLoading
                  ? 'Loading preset...'
                  : 'Default model'}
            </span>
            <span>•</span>
            <span>
              {resolvedToolsCount}{' '}
              {resolvedToolsCount === 1 ? 'tool' : 'tools'} active
            </span>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {needsAttention && (
          <button
            type="button"
            onClick={() => onRequestConfigureKey(presetProvider)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-warning/15 text-warning border border-warning/30 hover:bg-warning/25 transition-all cursor-pointer animate-pulse"
            title="Configure required API key"
          >
            <AlertTriangle size={12} />
            <span>
              {getProviderDisplayName(presetProvider)}:{' '}
              {hasProviderNeedsAttention(presetProvider)
                ? 'Needs attention'
                : 'Key required'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenToolsDrawer}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium bg-app hover:bg-raised border border-subtle text-primary transition-colors cursor-pointer"
          title="Inspect attached tools & capabilities"
        >
          <Wrench size={13} className="text-secondary" />
          <span>
            {resolvedToolsCount}{' '}
            {resolvedToolsCount === 1 ? 'tool' : 'tools'}
          </span>
          <ChevronDown size={11} className="text-muted" />
        </button>
      </div>
    </div>
  );
}
