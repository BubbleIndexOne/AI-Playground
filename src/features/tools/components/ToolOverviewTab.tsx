/**
 * @fileoverview Tab component rendering tool metadata configuration and active version summary.
 */

import { Tool, ToolVersion } from '../../../api/types/tools.types';
import { Badge, Card, KeyValueList } from '../../../shared/ui';
import { formatDateTime } from '../../../shared/utils/formatters';

interface ToolOverviewTabProps {
  readonly tool: Tool;
  readonly currentVersion: ToolVersion | null;
}

export function ToolOverviewTab({
  tool,
  currentVersion,
}: ToolOverviewTabProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <Card padding="md" className="space-y-3">
        <h3 className="text-[14px] font-semibold text-primary">
          Tool configuration
        </h3>
        <KeyValueList
          items={[
            { key: 'ID', value: tool.id, mono: true },
            { key: 'Type', value: tool.type, mono: true },
            {
              key: 'Connector',
              value: tool.connector_type ?? 'None',
              mono: Boolean(tool.connector_type),
            },
            {
              key: 'Browser execution',
              value: tool.allow_client_execution ? 'Allowed' : 'Disabled',
            },
            {
              key: 'MCP Hosting',
              value: tool.is_mcp_hosted
                ? 'Active MCP Server'
                : tool.mcp_hosting_status && tool.mcp_hosting_status !== 'none'
                  ? `Evaluation: ${tool.mcp_hosting_status}`
                  : 'None',
            },
            {
              key: 'Visibility',
              value: tool.is_public ? 'Public' : 'Private',
            },
            {
              key: 'Updated',
              value: formatDateTime(tool.updated_at),
            },
          ]}
        />
      </Card>

      <Card padding="md" className="space-y-3">
        <h3 className="text-[14px] font-semibold text-primary">
          Active version summary
        </h3>
        {currentVersion ? (
          <div className="space-y-3">
            <KeyValueList
              items={[
                {
                  key: 'Version number',
                  value: `v${currentVersion.version}`,
                  mono: true,
                },
                {
                  key: 'Sandbox test status',
                  value:
                    currentVersion.test_results_json?.status ?? 'Not tested',
                },
                {
                  key: 'Created',
                  value: formatDateTime(currentVersion.created_at),
                },
              ]}
            />
            <div className="space-y-1.5">
              <span className="text-[12px] text-secondary">
                Declared capabilities
              </span>
              <div className="flex flex-wrap gap-1.5">
                {currentVersion.capabilities_json?.length ? (
                  currentVersion.capabilities_json.map((c: string) => (
                    <Badge key={c} mono variant="neutral">
                      {c}
                    </Badge>
                  ))
                ) : (
                  <span className="text-[12px] text-muted">None</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-[13px] text-secondary">
            No version has been saved yet. Author code and schema to create
            version 1.
          </p>
        )}
      </Card>
    </div>
  );
}
