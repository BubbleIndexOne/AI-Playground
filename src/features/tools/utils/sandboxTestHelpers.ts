/**
 * @fileoverview Helper functions for converting sandbox execution outcomes into persisted test specs.
 */

import { ToolTestResults } from '../../../api/types/tools.types';
import { SandboxExecutionOutcome } from '../../../sandbox/protocol';

export function toSpecTestResult(
  outcome: SandboxExecutionOutcome
): ToolTestResults {
  return {
    status: outcome.status,
    result: outcome.result,
    observedCalls: outcome.observedCalls,
    durationMs: outcome.durationMs,
    inputsUsed: outcome.inputsUsed,
    timestamp: outcome.timestamp,
    reason: outcome.reason,
    details: outcome.details,
  };
}
