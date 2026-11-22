/**
 * @fileoverview Presenter hook managing tool publishing registration audits and
 * MCP server hosting evaluation requests.
 */

import { useState } from 'react';
import {
  Tool,
  ToolRegistrationResponse,
  ToolVersion,
} from '../../../api/types/tools.types';
import { SandboxTestStatus, ToolStatus } from '../../../domain/enums';
import { toast } from '../../../shared/ui';
import { useToolMutations } from './useTools';

interface UseToolPublishingPresenterOptions {
  readonly tool: Tool;
  readonly currentVersion?: ToolVersion | null;
}

export function useToolPublishingPresenter({
  tool,
  currentVersion,
}: UseToolPublishingPresenterOptions) {
  const {
    registerToolMutation,
    requestMcpHostingMutation,
    withdrawMcpHostingMutation,
  } = useToolMutations(tool.id);

  const [optionalInputsText, setOptionalInputsText] = useState('{}');
  const [inputParseError, setInputParseError] = useState<string | null>(null);
  const [registrationResult, setRegistrationResult] =
    useState<ToolRegistrationResponse | null>(null);

  const hasPassingSandboxTest =
    currentVersion?.test_results_json?.status === SandboxTestStatus.Passed;

  const isRegistered = tool.status === ToolStatus.Registered;
  const mcpStatus = tool.mcp_hosting_status ?? 'none';

  const handleRequestPublish = async () => {
    setInputParseError(null);
    let parsedInputs: Record<string, unknown> | undefined = undefined;

    if (optionalInputsText.trim()) {
      try {
        const parsed = JSON.parse(optionalInputsText);
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          setInputParseError('Audit inputs must be a JSON object.');
          return;
        }
        parsedInputs = parsed as Record<string, unknown>;
      } catch (err) {
        setInputParseError(err instanceof Error ? err.message : 'Invalid JSON');
        return;
      }
    }

    try {
      const response = await registerToolMutation.mutateAsync(parsedInputs);
      setRegistrationResult(response);
      toast.success('Submitted for registration audit');
    } catch {
      // Handled via ErrorBanner
    }
  };

  const handleRequestMcpHosting = async () => {
    try {
      await requestMcpHostingMutation.mutateAsync();
      toast.success(
        'MCP Hosting Requested',
        'Queued for automated admin pipeline verification.'
      );
    } catch (err) {
      toast.error(
        'MCP Request Failed',
        err instanceof Error ? err.message : String(err)
      );
    }
  };

  const handleWithdrawMcpHosting = async () => {
    try {
      await withdrawMcpHostingMutation.mutateAsync();
      toast.info(
        'Request Withdrawn',
        'MCP server hosting evaluation request was canceled.'
      );
    } catch (err) {
      toast.error(
        'Withdrawal Failed',
        err instanceof Error ? err.message : String(err)
      );
    }
  };

  return {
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
    isRegistering: registerToolMutation.isPending,
    registerError: registerToolMutation.error,
    isRequestingMcp: requestMcpHostingMutation.isPending,
    isWithdrawingMcp: withdrawMcpHostingMutation.isPending,
  };
}
