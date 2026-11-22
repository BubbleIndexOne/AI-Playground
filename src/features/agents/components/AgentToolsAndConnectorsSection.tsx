/**
 * @fileoverview Form section for searching, attaching, pinning versions of tools,
 * and configuring connector integrations for an agent.
 */

import { Search } from 'lucide-react';
import { Tool } from '../../../api/types/tools.types';
import { ConnectorType } from '../../../domain/enums';
import { Checkbox, Input, ToolStatusBadge } from '../../../shared/ui';
import { AttachedAgentTool } from '../../../storage/interfaces/AgentRepository';
import { AVAILABLE_CONNECTOR_TYPES } from '../constants/agentForm.constants';

interface AgentToolsAndConnectorsSectionProps {
  readonly attachedTools: readonly AttachedAgentTool[];
  readonly toolSearch: string;
  readonly onToolSearchChange: (val: string) => void;
  readonly filteredTools: readonly Tool[];
  readonly onToggleTool: (toolId: string) => void;
  readonly onUpdatePinnedVersion: (toolId: string, val: string) => void;
  readonly attachedConnectors: readonly ConnectorType[];
  readonly onToggleConnector: (type: ConnectorType) => void;
}

export function AgentToolsAndConnectorsSection({
  attachedTools,
  toolSearch,
  onToolSearchChange,
  filteredTools,
  onToggleTool,
  onUpdatePinnedVersion,
  attachedConnectors,
  onToggleConnector,
}: AgentToolsAndConnectorsSectionProps) {
  return (
    <>
      {/* Assigned Equipment & Tools */}
      <section className="space-y-3 pt-4 border-t border-subtle">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-[14px] font-semibold text-primary">
            Assigned Equipment & Tools ({attachedTools.length} active)
          </h3>
          <div className="w-56">
            <Input
              type="search"
              leftIcon={<Search size={14} />}
              value={toolSearch}
              onChange={(e) => onToolSearchChange(e.target.value)}
              placeholder="Search tools..."
            />
          </div>
        </div>

        <div className="max-h-56 overflow-y-auto rounded-xl border border-subtle bg-app divide-y divide-subtle">
          {filteredTools.length === 0 ? (
            <p className="p-4 text-[13px] text-secondary text-center">
              No matching tools found.
            </p>
          ) : (
            filteredTools.map((t) => {
              const attached = attachedTools.find((a) => a.toolId === t.id);
              return (
                <div
                  key={t.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <Checkbox
                    checked={Boolean(attached)}
                    onChange={() => onToggleTool(t.id)}
                    label={
                      <span className="inline-flex items-center gap-2">
                        <span>{t.name}</span>
                        <span className="font-mono text-[11px] text-muted">
                          {t.type}
                        </span>
                        <ToolStatusBadge status={t.status} />
                      </span>
                    }
                    description={t.description ?? undefined}
                  />
                  {attached && (
                    <div className="w-28 shrink-0">
                      <Input
                        type="number"
                        mono
                        min={1}
                        value={attached.pinnedVersion ?? ''}
                        onChange={(e) =>
                          onUpdatePinnedVersion(t.id, e.target.value)
                        }
                        placeholder="Latest"
                        title="Optional pinned version number"
                      />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Integrations & Connectors */}
      <section className="space-y-3 pt-4 border-t border-subtle">
        <h3 className="text-[14px] font-semibold text-primary">
          Integrations & Connectors
        </h3>
        <div className="flex flex-wrap items-center gap-6">
          {AVAILABLE_CONNECTOR_TYPES.map((connType) => (
            <Checkbox
              key={connType}
              checked={attachedConnectors.includes(connType)}
              onChange={() => onToggleConnector(connType)}
              label={<span className="capitalize">{connType}</span>}
            />
          ))}
        </div>
      </section>
    </>
  );
}
