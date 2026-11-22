/**
 * @fileoverview Pure presentation drawer displaying attached tools and connectors for the active agent.
 */

import { Link } from 'react-router-dom';
import { ResolvedExecutableTool } from '../../../runtime/executors/ToolExecutor';
import { Badge, Drawer } from '../../../shared/ui';
import { AgentRecord } from '../../../storage/interfaces/AgentRepository';

interface ChatToolsDrawerProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly selectedAgent: AgentRecord | null;
  readonly resolvedTools: readonly ResolvedExecutableTool[];
}

export function ChatToolsDrawer({
  open,
  onClose,
  selectedAgent,
  resolvedTools,
}: ChatToolsDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Attached Tools & Capabilities"
      description={`Capabilities equipped on ${selectedAgent?.name ?? 'agent'} for execution in conversation.`}
      width="lg"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between text-[13px] font-semibold text-primary">
          <span>Client & Sandboxed Tools ({resolvedTools.length})</span>
          <Link
            to="/tools"
            className="text-accent text-[12px] font-normal hover:underline"
          >
            Manage tools catalog →
          </Link>
        </div>

        {resolvedTools.length === 0 ? (
          <p className="text-[13px] text-muted p-4 text-center border border-dashed border-subtle rounded-xl">
            No tools attached to this agent.
          </p>
        ) : (
          <div className="space-y-2.5">
            {resolvedTools.map((rt) => (
              <div
                key={rt.tool.id}
                className="p-3 rounded-xl border border-subtle bg-app flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold text-primary font-mono">
                      {rt.tool.name}
                    </span>
                    <Badge variant="neutral" mono>
                      v{rt.version.version}
                    </Badge>
                  </div>
                  <Badge variant={rt.executableInBrowser ? 'success' : 'muted'}>
                    {rt.executableInBrowser
                      ? 'Sandboxed execution'
                      : 'Non-executable'}
                  </Badge>
                </div>
                {rt.tool.description && (
                  <p className="text-[12px] text-secondary">
                    {rt.tool.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {selectedAgent?.attachedConnectors &&
          selectedAgent.attachedConnectors.length > 0 && (
            <div className="space-y-2.5 pt-4 border-t border-subtle">
              <span className="text-[13px] font-semibold text-primary">
                Connectors ({selectedAgent.attachedConnectors.length})
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedAgent.attachedConnectors.map((conn) => (
                  <Badge key={conn} variant="muted" mono>
                    {conn}
                  </Badge>
                ))}
              </div>
            </div>
          )}
      </div>
    </Drawer>
  );
}
