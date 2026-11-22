/**
 * @fileoverview Panel for managing tool registration audits and MCP server
 * hosting evaluation requests.
 */

import {
  CheckCircle2,
  Clock,
  Cloud,
  Send,
  ShieldCheck,
  Undo2,
  XCircle,
} from 'lucide-react';
import { Tool, ToolVersion } from '../../../api/types/tools.types';
import { ErrorBanner } from '../../../shared/components/ErrorBanner';
import {
  Badge,
  Button,
  Card,
  CodeBlock,
  CodeEditor,
  FormField,
} from '../../../shared/ui';
import { useToolPublishingPresenter } from '../hooks/useToolPublishingPresenter';

interface ToolPublishingPanelProps {
  readonly tool: Tool;
  readonly currentVersion?: ToolVersion | null;
}

export function ToolPublishingPanel({
  tool,
  currentVersion,
}: ToolPublishingPanelProps) {
  const {
    optionalInputsText,
    setOptionalInputsText,
    inputParseError,
    registrationResult,
    hasPassingSandboxTest,
    isRegistered,
    mcpStatus,
    handleRequestPublish,
    handleRequestMcpHosting,
    handleWithdrawMcpHosting,
    isRegistering,
    registerError,
    isRequestingMcp,
    isWithdrawingMcp,
  } = useToolPublishingPresenter({ tool, currentVersion });

  return (
    <div className="space-y-6">
      {/* 1. Sandbox Registration Audit */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <h3 className="text-[16px] font-semibold text-primary">
              Registration security audit
            </h3>
            <p className="text-[13px] text-secondary">
              Submits this version to the backend registration sandbox for
              automated security auditing and dynamic execution profiling.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            icon={<Send size={15} />}
            loading={isRegistering}
            disabled={!hasPassingSandboxTest}
            onClick={handleRequestPublish}
          >
            Submit for registration
          </Button>
        </div>

        {!hasPassingSandboxTest && (
          <div className="rounded-lg border border-warning/40 bg-warning/5 px-4 py-3 text-[13px] text-secondary flex items-start gap-2.5">
            <span className="text-warning font-semibold shrink-0">Note:</span>
            <span>
              This tool version must pass a browser sandbox test before it can
              be submitted for backend registration audit. Go to the{' '}
              <strong className="text-primary font-medium">Test</strong> tab to
              execute and attach results.
            </span>
          </div>
        )}

        {registerError && <ErrorBanner error={registerError} />}

        <div className="space-y-2 pt-2">
          <FormField
            label="Optional audit parameters (JSON)"
            hint="Custom mock inputs passed to run(params) during backend registration test."
            error={inputParseError ?? undefined}
          >
            <CodeEditor
              rows={4}
              value={optionalInputsText}
              onChange={setOptionalInputsText}
            />
          </FormField>
        </div>

        {registrationResult && (
          <div className="space-y-3 pt-3 border-t border-subtle">
            <div className="flex items-center gap-2">
              {registrationResult.status === 'passed' ? (
                <CheckCircle2 size={16} className="text-success" />
              ) : (
                <XCircle size={16} className="text-danger" />
              )}
              <span className="text-[14px] font-semibold text-primary capitalize">
                Audit Result: {registrationResult.status}
              </span>
              {registrationResult.tool?.id && (
                <span className="text-[12px] font-mono text-muted">
                  (Registered tool ID: {registrationResult.tool.id})
                </span>
              )}
            </div>

            {registrationResult.reason && (
              <p className="text-[13px] text-secondary">
                {registrationResult.reason}
              </p>
            )}

            <div className="space-y-1">
              <span className="text-[12px] font-medium text-secondary">
                Audit payload details
              </span>
              <CodeBlock
                code={JSON.stringify(registrationResult, null, 2)}
                showLineNumbers
                maxHeight="max-h-60"
              />
            </div>
          </div>
        )}
      </Card>

      {/* 2. MCP Server Hosting Pipeline */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-semibold text-primary">
                MCP Server Hosting Pipeline
              </h3>
              {tool.is_mcp_hosted ? (
                <Badge variant="success">
                  <ShieldCheck size={12} className="mr-1" />
                  MCP Hosted
                </Badge>
              ) : mcpStatus === 'pending' ? (
                <Badge variant="warning">
                  <Clock size={12} className="mr-1" />
                  Evaluation In-Review
                </Badge>
              ) : (
                <Badge variant="neutral">Not Hosted</Badge>
              )}
            </div>
            <p className="text-[13px] text-secondary">
              Promote approved tools to automated, isolated MCP server
              containers accessible by external Claude Desktop, Cursor, and
              custom AI clients.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {mcpStatus === 'pending' ? (
              <Button
                variant="secondary"
                size="md"
                icon={<Undo2 size={15} />}
                loading={isWithdrawingMcp}
                onClick={handleWithdrawMcpHosting}
              >
                Withdraw Request
              </Button>
            ) : !tool.is_mcp_hosted ? (
              <Button
                variant="primary"
                size="md"
                icon={<Cloud size={15} />}
                loading={isRequestingMcp}
                disabled={!isRegistered}
                onClick={handleRequestMcpHosting}
              >
                Request MCP Hosting
              </Button>
            ) : null}
          </div>
        </div>

        {!isRegistered && !tool.is_mcp_hosted && (
          <div className="rounded-lg border border-subtle bg-app px-4 py-3 text-[13px] text-secondary flex items-start gap-2.5">
            <span className="text-primary font-semibold shrink-0">
              Prerequisite:
            </span>
            <span>
              Tools must successfully pass the registration security audit and
              be marked <strong className="text-primary">Registered</strong>{' '}
              before an MCP server hosting evaluation can be requested.
            </span>
          </div>
        )}

        {tool.is_mcp_hosted && (
          <div className="rounded-xl border border-success/30 bg-success/5 p-4 space-y-2">
            <div className="flex items-center gap-2 text-success font-semibold text-[14px]">
              <ShieldCheck size={16} />
              <span>MCP Server Active & Hosted</span>
            </div>
            <p className="text-[13px] text-secondary">
              This tool is actively running as an isolated standard MCP server
              protocol endpoint on the network with automatic sandboxing and
              session scoping.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
