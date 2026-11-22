/**
 * @fileoverview Presenter hook managing tool detail data, tab selection, version creation,
 * validation, and rejection reason resolution.
 */

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ToolTestResults } from '../../../api/types/tools.types';
import { ToolType } from '../../../domain/enums';
import { toast } from '../../../shared/ui';
import {
  DEFAULT_CLIENT_CODE,
  DEFAULT_SCHEMA_JSON,
} from '../constants/toolEditor.constants';
import {
  useToolDetailQuery,
  useToolMutations,
  useToolVersionsQuery,
} from './useTools';

export type ToolTab =
  | 'overview'
  | 'code'
  | 'schema'
  | 'versions'
  | 'test'
  | 'publishing';

export function useToolDetailPagePresenter() {
  const { id } = useParams<{ id: string }>();
  const { data: tool, isLoading, error } = useToolDetailQuery(id);
  const { data: versionsList } = useToolVersionsQuery(id);
  const { createVersionMutation } = useToolMutations(id);

  const [activeTab, setActiveTab] = useState<ToolTab>('overview');
  const [editMetaOpen, setEditMetaOpen] = useState(false);

  const allVersions = useMemo(
    () => versionsList ?? tool?.versions ?? [],
    [versionsList, tool?.versions]
  );
  const currentVersion = tool?.current_version ?? allVersions[0] ?? null;
  const isClientTool = tool?.type === ToolType.Client;

  const [code, setCode] = useState(DEFAULT_CLIENT_CODE);
  const [schemaText, setSchemaText] = useState(
    JSON.stringify(DEFAULT_SCHEMA_JSON, null, 2)
  );
  const [capabilities, setCapabilities] = useState<string[]>([]);
  const [attachedTestResults, setAttachedTestResults] =
    useState<ToolTestResults | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!tool) return;
    const ver = tool.current_version ?? allVersions[0] ?? null;
    if (ver) {
      setCode(tool.type === ToolType.Client ? ver.code ?? '' : '');
      setSchemaText(JSON.stringify(ver.schema_json ?? {}, null, 2));
      setCapabilities(ver.capabilities_json ?? []);
      setAttachedTestResults(ver.test_results_json ?? null);
    } else {
      setCode(tool.type === ToolType.Client ? DEFAULT_CLIENT_CODE : '');
      setSchemaText(JSON.stringify(DEFAULT_SCHEMA_JSON, null, 2));
      setCapabilities([]);
      setAttachedTestResults(null);
    }
  }, [tool, allVersions]);

  const parsedSchema = useMemo(() => {
    try {
      const raw = JSON.parse(schemaText);
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        return raw as Record<string, unknown>;
      }
    } catch {
      // Handled on save
    }
    return {};
  }, [schemaText]);

  const handleSaveVersion = async (overrideTestResult?: ToolTestResults) => {
    setValidationError(null);
    if (isClientTool && !code.trim()) {
      setValidationError('Client tools require JavaScript module code.');
      return;
    }
    if (!isClientTool && code.trim().length > 0) {
      setValidationError('MCP tools must not include code.');
      return;
    }

    let validSchema: Record<string, unknown>;
    try {
      const parsed = JSON.parse(schemaText);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setValidationError('Schema must be a valid JSON object.');
        return;
      }
      validSchema = parsed as Record<string, unknown>;
    } catch (err) {
      setValidationError(
        `Invalid JSON schema: ${err instanceof Error ? err.message : String(err)}`
      );
      return;
    }

    const nextTestResults = overrideTestResult ?? attachedTestResults;
    const created = await createVersionMutation.mutateAsync({
      code: isClientTool ? code : null,
      schema_json: validSchema,
      capabilities_json: capabilities,
      test_results_json: nextTestResults,
    });
    if (overrideTestResult) {
      setAttachedTestResults(overrideTestResult);
    }
    toast.success(`Saved version ${created.version}`);
  };

  const toggleCapability = (capId: string) => {
    setCapabilities((prev) =>
      prev.includes(capId) ? prev.filter((c) => c !== capId) : [...prev, capId]
    );
  };

  const resolvedRejectionReason = useMemo(() => {
    if (!tool) return null;
    const currentTestResults =
      currentVersion?.test_results_json ?? tool.current_version?.test_results_json;

    const failureDetail =
      currentTestResults?.details &&
      typeof currentTestResults.details === 'object' &&
      'error' in (currentTestResults.details as Record<string, unknown>)
        ? String((currentTestResults.details as Record<string, unknown>).error)
        : null;

    return (
      tool.rejection_reason ||
      tool.reason ||
      (currentTestResults?.status === 'failed' && currentTestResults.reason
        ? failureDetail
          ? `${currentTestResults.reason}: ${failureDetail}`
          : currentTestResults.reason
        : null) ||
      allVersions.find(
        (v) =>
          v.test_results_json?.status === 'failed' &&
          v.test_results_json?.reason
      )?.test_results_json?.reason ||
      null
    );
  }, [tool, currentVersion, allVersions]);

  return {
    tool,
    isLoading,
    error,
    activeTab,
    setActiveTab,
    editMetaOpen,
    setEditMetaOpen,
    allVersions,
    currentVersion,
    isClientTool,
    code,
    setCode,
    schemaText,
    setSchemaText,
    parsedSchema,
    capabilities,
    toggleCapability,
    attachedTestResults,
    setAttachedTestResults,
    validationError,
    resolvedRejectionReason,
    handleSaveVersion,
    createVersionMutation,
  };
}
