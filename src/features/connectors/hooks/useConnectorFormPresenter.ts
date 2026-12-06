/**
 * @fileoverview Generic config-driven presenter hook for connector credential forms.
 */

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { ConnectorTestResponse } from '../../../api/types/connectors.types';
import {
  ConnectorConfig,
  ConnectorFieldSchema,
  createInitialConnectorValues,
} from '../../../domain/connectors';
import { toast } from '../../../shared/ui';
import { useConnectorMutations } from './useConnectors';

interface UseConnectorFormPresenterOptions {
  readonly config: ConnectorConfig;
  readonly isConfigured: boolean;
  readonly onSaved?: () => void;
}

export interface ConnectorFieldRowItem {
  readonly schema: ConnectorFieldSchema;
  readonly colClass: string;
  readonly stringValue: string;
  readonly booleanValue: boolean;
}

export interface ConnectorFieldRow {
  readonly id: string;
  readonly gridClass: string;
  readonly items: readonly ConnectorFieldRowItem[];
}

const GRID_COLUMNS_BY_SUM: Readonly<Record<number, string>> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2 gap-3',
  3: 'grid-cols-1 sm:grid-cols-3 gap-3',
};

const COL_SPAN_CLASS: Readonly<Record<number, string>> = {
  1: '',
  2: 'sm:col-span-2',
  3: 'sm:col-span-3',
};

export function useConnectorFormPresenter({
  config,
  isConfigured,
  onSaved,
}: UseConnectorFormPresenterOptions) {
  const { saveMutation, testMutation } = useConnectorMutations();

  const [values, setValues] = useState<Record<string, string | boolean>>(() =>
    createInitialConnectorValues(config)
  );
  const [verifyBeforeSave, setVerifyBeforeSave] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<ConnectorTestResponse | null>(
    null
  );

  useEffect(() => {
    setValues(createInitialConnectorValues(config));
    setVerifyBeforeSave(true);
    setValidationError(null);
    setTestResult(null);
  }, [config]);

  const setFieldValue = (key: string, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const resetForm = () => {
    setValues(createInitialConnectorValues(config));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const validated = config.validate(values);
    if (!validated.success) {
      setValidationError(validated.error);
      return;
    }

    await saveMutation.mutateAsync({
      type: config.type,
      credentials: validated.data,
      verify: verifyBeforeSave,
    });
    resetForm();
    toast.success(
      `${config.label} configured`,
      'Credentials were saved and cleared from the form.'
    );
    onSaved?.();
  };

  const handleTestForm = async () => {
    setValidationError(null);
    setTestResult(null);

    const validated = config.validate(values);
    if (!validated.success) {
      setValidationError(validated.error);
      return;
    }

    const res = await testMutation.mutateAsync({
      type: config.type,
      credentials: validated.data,
    });
    setTestResult(res);
  };

  const handleTestStored = async () => {
    setValidationError(null);
    setTestResult(null);
    const res = await testMutation.mutateAsync({
      type: config.type,
    });
    setTestResult(res);
  };

  const fieldRows: readonly ConnectorFieldRow[] = useMemo(() => {
    const grouped: ConnectorFieldSchema[][] = [];
    const seenGroups = new Map<string, number>();

    for (const field of config.fields) {
      if (field.rowGroup && seenGroups.has(field.rowGroup)) {
        const idx = seenGroups.get(field.rowGroup)!;
        grouped[idx].push(field);
      } else {
        if (field.rowGroup) {
          seenGroups.set(field.rowGroup, grouped.length);
        }
        grouped.push([field]);
      }
    }

    return grouped.map((group, index) => {
      const spanSum = group.reduce((acc, f) => acc + (f.colSpan ?? 1), 0);
      const gridClass =
        group.length > 1
          ? (GRID_COLUMNS_BY_SUM[spanSum] ?? 'grid-cols-1 sm:grid-cols-2 gap-3')
          : 'space-y-4';
      const items: ConnectorFieldRowItem[] = group.map((schema) => {
        const raw = values[schema.key];
        return {
          schema,
          colClass: group.length > 1 ? (COL_SPAN_CLASS[schema.colSpan ?? 1] ?? '') : '',
          stringValue: typeof raw === 'string' ? raw : '',
          booleanValue: typeof raw === 'boolean' ? raw : false,
        };
      });

      return {
        id: `${config.type}-row-${index}`,
        gridClass,
        items,
      };
    });
  }, [config, values]);

  const canSubmit = config.canSubmit(values);
  const submitLabel = isConfigured
    ? `Update ${config.label}`
    : `Save ${config.label}`;
  const testResultHeader = testResult
    ? `Test result (${testResult.status ?? (testResult.ok || testResult.success ? 'ok' : 'checked')}${
        typeof testResult.latencyMs === 'number'
          ? ` · ${testResult.latencyMs} ms`
          : ''
      })`
    : null;
  const formattedTestResult = testResult
    ? JSON.stringify(testResult, null, 2)
    : '';

  return {
    fieldRows,
    verifyBeforeSave,
    setVerifyBeforeSave,
    setFieldValue,
    validationError,
    testResult,
    testResultHeader,
    formattedTestResult,
    canSubmit,
    submitLabel,
    handleSave,
    handleTestForm,
    handleTestStored,
    isSaving: saveMutation.isPending,
    isTesting: testMutation.isPending,
    saveError: saveMutation.error,
    testError: testMutation.error,
  };
}
