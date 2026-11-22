/**
 * @fileoverview Sandbox execution test panel with code editor, parameter input forms,
 * capability policy controls, and outcome visualization.
 */

import { Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ToolTestResults } from '../../../api/types/tools.types';
import { ToolType } from '../../../domain/enums';
import { derivePolicyFromCapabilities } from '../../../sandbox/controls/capabilitiesControl';
import {
  DEFAULT_SANDBOX_POLICY,
  SandboxExecutionOutcome,
  SandboxPolicy,
} from '../../../sandbox/protocol';
import { Button, Card, CodeEditor } from '../../../shared/ui';
import { useToolMutations } from '../hooks/useTools';
import { GeneratedParamsForm } from './GeneratedParamsForm';
import { SandboxOutcomeCard } from './SandboxOutcomeCard';
import { SandboxPolicyControls } from './SandboxPolicyControls';

interface SandboxTestPanelProps {
  readonly toolType: ToolType;
  readonly code: string;
  readonly onChangeCode?: (next: string) => void;
  readonly schemaJson: Record<string, unknown>;
  readonly declaredCapabilities: readonly string[];
  readonly attachedResults: ToolTestResults | null;
  readonly onAttachResults: (results: ToolTestResults | null) => void;
  readonly onSaveVersionWithTest?: (results: ToolTestResults) => Promise<void>;
  readonly isSavingVersion?: boolean;
}

export function SandboxTestPanel({
  toolType,
  code,
  onChangeCode,
  schemaJson,
  declaredCapabilities,
  attachedResults,
  onAttachResults,
  onSaveVersionWithTest,
  isSavingVersion = false,
}: SandboxTestPanelProps) {
  const { sandboxRunMutation } = useToolMutations();

  const [policy, setPolicy] = useState<SandboxPolicy>(() =>
    derivePolicyFromCapabilities(declaredCapabilities, DEFAULT_SANDBOX_POLICY)
  );
  const [paramsValues, setParamsValues] = useState<Record<string, unknown>>({});
  const [rawParamsText, setRawParamsText] = useState('{}');
  const [useRawJson, setUseRawJson] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] =
    useState<SandboxExecutionOutcome | null>(null);

  useEffect(() => {
    setPolicy((prev) => ({
      ...prev,
      declaredCapabilities: [...declaredCapabilities],
    }));
  }, [declaredCapabilities]);

  if (toolType === ToolType.Mcp) {
    return (
      <Card padding="md" className="space-y-1.5">
        <h3 className="text-[14px] font-semibold text-primary">
          Browser sandbox
        </h3>
        <p className="text-[13px] text-secondary">
          MCP tools do not include client-side JavaScript code and cannot be executed in the browser worker sandbox.
        </p>
      </Card>
    );
  }

  const handleRunSandbox = async () => {
    setJsonError(null);
    let finalParams: Record<string, unknown> = paramsValues;

    if (useRawJson) {
      try {
        const parsed = JSON.parse(rawParamsText);
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          setJsonError('Test input JSON must be an object.');
          return;
        }
        finalParams = parsed as Record<string, unknown>;
      } catch (err) {
        setJsonError(err instanceof Error ? err.message : 'Invalid JSON');
        return;
      }
    }

    const outcome = await sandboxRunMutation.mutateAsync({
      code,
      params: finalParams,
      policy: {
        ...policy,
        declaredCapabilities: [...declaredCapabilities],
      },
    });
    setLastOutcome(outcome);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-[12px] text-secondary">
          The browser sandbox is a developer convenience. Backend registration is the authoritative audit.
        </p>
        <Button
          variant="primary"
          size="md"
          icon={<Play size={15} />}
          loading={sandboxRunMutation.isPending}
          disabled={!code.trim()}
          onClick={handleRunSandbox}
        >
          Run test
        </Button>
      </div>

      {/* Split Layout: Left Code Editor, Right Inputs + Policy + Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <Card padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-primary">
              Tool code
            </span>
            <span className="text-[11px] font-mono text-muted">
              export default async function run(params)
            </span>
          </div>
          <CodeEditor
            rows={16}
            value={code}
            disabled={!onChangeCode}
            onChange={(next) => onChangeCode?.(next)}
          />
        </Card>

        <div className="space-y-4">
          <Card padding="md" className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-primary">
                Test inputs
              </span>
              <button
                type="button"
                onClick={() => {
                  if (!useRawJson) {
                    setRawParamsText(JSON.stringify(paramsValues, null, 2));
                  }
                  setUseRawJson(!useRawJson);
                }}
                className="text-[12px] font-medium text-accent hover:underline cursor-pointer"
              >
                {useRawJson ? 'Use generated form' : 'Edit JSON'}
              </button>
            </div>

            {jsonError && (
              <p className="text-[12px] text-danger">{jsonError}</p>
            )}

            {useRawJson ? (
              <CodeEditor
                rows={5}
                value={rawParamsText}
                onChange={setRawParamsText}
              />
            ) : (
              <GeneratedParamsForm
                schemaJson={schemaJson}
                values={paramsValues}
                onChange={setParamsValues}
              />
            )}
          </Card>

          <SandboxPolicyControls policy={policy} onChange={setPolicy} />

          {lastOutcome && (
            <SandboxOutcomeCard
              outcome={lastOutcome}
              onAttachResults={onAttachResults}
              onSaveVersionWithTest={onSaveVersionWithTest}
              isSavingVersion={isSavingVersion}
            />
          )}

          {attachedResults && (
            <div className="flex items-center justify-between rounded-lg border border-success-border bg-success-tint px-3.5 py-2 text-[12px] text-success">
              <span>
                Attached test result ({attachedResults.status},{' '}
                {attachedResults.durationMs ?? 0} ms) ready to save with version.
              </span>
              <button
                type="button"
                onClick={() => onAttachResults(null)}
                className="underline font-medium cursor-pointer"
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
