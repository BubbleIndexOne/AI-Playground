/**
 * @fileoverview Card rendering sandbox execution outcome, status banner,
 * observed system/network calls, and formatted result payload.
 */

import { CheckCircle2, XCircle } from 'lucide-react';
import { ToolTestResults } from '../../../api/types/tools.types';
import { SandboxTestStatus } from '../../../domain/enums';
import { SandboxExecutionOutcome } from '../../../sandbox/protocol';
import { Badge, Button, Card, CodeBlock, toast } from '../../../shared/ui';
import { toSpecTestResult } from '../utils/sandboxTestHelpers';

interface SandboxOutcomeCardProps {
  readonly outcome: SandboxExecutionOutcome;
  readonly onAttachResults: (results: ToolTestResults | null) => void;
  readonly onSaveVersionWithTest?: (results: ToolTestResults) => Promise<void>;
  readonly isSavingVersion?: boolean;
}

export function SandboxOutcomeCard({
  outcome,
  onAttachResults,
  onSaveVersionWithTest,
  isSavingVersion = false,
}: SandboxOutcomeCardProps) {
  const isPassed = outcome.status === SandboxTestStatus.Passed;

  return (
    <Card padding="md" className="space-y-4">
      {/* Passed/Failed Banner */}
      <div
        className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 ${
          isPassed
            ? 'border-success-border bg-success-tint text-success'
            : 'border-danger-border bg-danger-tint text-danger'
        }`}
      >
        <div className="flex items-center gap-2">
          {isPassed ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
          <span className="text-[13px] font-semibold capitalize">
            Test {outcome.status}
          </span>
          <span className="text-[12px] font-mono tabular-nums opacity-90">
            · {outcome.durationMs ?? 0} ms
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const specRes = toSpecTestResult(outcome);
              onAttachResults(specRes);
              toast.success('Test results attached to version draft');
            }}
          >
            Attach result
          </Button>
          {onSaveVersionWithTest && (
            <Button
              variant="primary"
              size="sm"
              loading={isSavingVersion}
              onClick={() => onSaveVersionWithTest(toSpecTestResult(outcome))}
            >
              Save version with result
            </Button>
          )}
        </div>
      </div>

      {outcome.reason && (
        <p className="text-[12px] text-danger font-medium">{outcome.reason}</p>
      )}

      {/* Observed Calls as Chips */}
      <div className="space-y-1.5">
        <span className="block text-[12px] font-medium text-secondary">
          Observed calls ({outcome.observedCalls?.length ?? 0})
        </span>
        {outcome.observedCalls && outcome.observedCalls.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {outcome.observedCalls.map((call, idx) => (
              <Badge
                key={idx}
                mono
                variant={call.allowed === false ? 'danger' : 'info'}
              >
                {call.capability}
                {call.method ? ` (${call.method})` : ''}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-[12px] text-muted">
            No network or storage calls observed.
          </p>
        )}
      </div>

      {/* Raw Result in CodeBlock */}
      <div className="space-y-1.5">
        <span className="block text-[12px] font-medium text-secondary">
          Result payload
        </span>
        <CodeBlock
          code={JSON.stringify(
            outcome.result ?? outcome.details ?? null,
            null,
            2
          )}
          showLineNumbers
          maxHeight="max-h-52"
        />
      </div>
    </Card>
  );
}
