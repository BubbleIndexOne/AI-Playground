/**
 * @fileoverview Card component rendering a single agent profile with blobbie avatar,
 * tool/connector badges, expandable model details, and management actions.
 */

import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Edit3,
  Info,
  MoreHorizontal,
  Trash2,
} from 'lucide-react';
import { useMemo } from 'react';
import { ModelPreset } from '../../../api/types/modelPresets.types';
import {
  getProviderDisplayName,
  isModelProvider,
  ModelProvider,
} from '../../../domain/providers';
import {
  Badge,
  BlobbieAvatar,
  Card,
  DropdownMenu,
  IconButton,
} from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';

interface AgentCardProps {
  readonly agent: AgentRecord;
  readonly presets?: readonly ModelPreset[];
  readonly savedProviders: Set<string>;
  readonly isDetailsOpen: boolean;
  readonly onToggleDetails: (agentId: string) => void;
  readonly onSelectChat: (agentId: string) => void;
  readonly onEdit: (agent: AgentRecord) => void;
  readonly onDuplicate: (agent: AgentRecord) => void;
  readonly onExportSingle: (agent: AgentRecord) => void;
  readonly onDelete: (agent: AgentRecord) => void;
}

export function AgentCard({
  agent,
  presets,
  savedProviders,
  isDetailsOpen,
  onToggleDetails,
  onSelectChat,
  onEdit,
  onDuplicate,
  onExportSingle,
  onDelete,
}: AgentCardProps) {
  const { presetName, provider, hasSavedKey } = useMemo(() => {
    const presetMap = new Map((presets ?? []).map((p) => [p.id, p]));
    const isExplicitPreset = Boolean(
      agent.modelPresetId && presetMap.has(agent.modelPresetId)
    );
    const defaultPreset =
      presets?.find((p) => savedProviders.has(p.provider as ModelProvider)) ??
      presets?.[0];
    const effectivePreset = isExplicitPreset
      ? presetMap.get(agent.modelPresetId)
      : defaultPreset;
    const name = isExplicitPreset
      ? (effectivePreset?.name ?? 'Default (auto)')
      : `Default (${effectivePreset?.name ?? 'auto'})`;
    const prov = effectivePreset?.provider;

    const keySaved = isExplicitPreset
      ? Boolean(prov && isModelProvider(prov) && savedProviders.has(prov))
      : savedProviders.size > 0;

    return { presetName: name, provider: prov, hasSavedKey: keySaved };
  }, [agent.modelPresetId, presets, savedProviders]);

  return (
    <Card
      interactive
      padding="md"
      onClick={() => onSelectChat(agent.id)}
      className="flex flex-col justify-between gap-4 cursor-pointer hover:border-accent/40 transition-all group"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BlobbieAvatar
              config={agent.avatar ?? agent.name}
              size="lg"
              title={agent.name}
            />
            <div className="min-w-0">
              <h2 className="text-[16px] font-semibold text-primary truncate group-hover:text-accent transition-colors">
                {agent.name}
              </h2>
              <span className="text-[12px] text-secondary">
                {agent.attachedTools.length} tools ·{' '}
                {agent.attachedConnectors.length} connectors
              </span>
            </div>
          </div>
          <div
            className="flex items-center gap-1.5 shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            <DropdownMenu
              items={[
                {
                  label: isDetailsOpen ? 'Hide details' : 'View details',
                  icon: <Info size={14} />,
                  onClick: () => onToggleDetails(agent.id),
                },
                {
                  label: 'Edit',
                  icon: <Edit3 size={14} />,
                  onClick: () => onEdit(agent),
                },
                {
                  label: 'Duplicate',
                  icon: <Copy size={14} />,
                  onClick: () => onDuplicate(agent),
                },
                {
                  label: 'Export JSON',
                  icon: <Download size={14} />,
                  onClick: () => onExportSingle(agent),
                },
                {
                  label: 'Delete',
                  icon: <Trash2 size={14} />,
                  danger: true,
                  onClick: () => onDelete(agent),
                },
              ]}
              trigger={
                <IconButton
                  aria-label={`More actions for ${agent.name}`}
                  icon={<MoreHorizontal size={16} />}
                  size="sm"
                />
              }
            />
          </div>
        </div>

        <p className="text-[13px] text-secondary line-clamp-2 min-h-[2.5rem]">
          {agent.description || 'No description provided.'}
        </p>
      </div>

      {/* Opt-in Extra Details */}
      <div
        className="pt-2 border-t border-subtle flex flex-col gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => onToggleDetails(agent.id)}
            className="inline-flex items-center gap-1 text-[12px] text-secondary hover:text-primary transition-colors py-0.5 px-1.5 rounded hover:bg-hover"
            aria-expanded={isDetailsOpen}
          >
            {isDetailsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            <span>{isDetailsOpen ? 'Hide details' : 'Details'}</span>
          </button>
          {!hasSavedKey && (
            <Badge variant="warning" className="text-[11px] py-0 px-1.5">
              <AlertTriangle size={10} className="mr-1" />
              No key saved
            </Badge>
          )}
        </div>

        {isDetailsOpen && (
          <div className="pt-1 flex flex-wrap items-center gap-2 animate-in fade-in duration-150">
            <Badge variant="neutral">{presetName}</Badge>
            {!hasSavedKey && (
              <Badge variant="warning">
                <AlertTriangle size={11} className="mr-1" />
                {provider
                  ? `${getProviderDisplayName(provider)}: no key saved`
                  : 'No key saved'}
              </Badge>
            )}
            <Badge variant="neutral" mono>
              {agent.attachedTools.length}{' '}
              {agent.attachedTools.length === 1 ? 'tool' : 'tools'}
            </Badge>
            <Badge variant="neutral" mono>
              {agent.attachedConnectors.length}{' '}
              {agent.attachedConnectors.length === 1
                ? 'connector'
                : 'connectors'}
            </Badge>
          </div>
        )}
      </div>
    </Card>
  );
}
