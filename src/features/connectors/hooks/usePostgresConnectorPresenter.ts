/**
 * @fileoverview Presenter hook managing PostgreSQL connector state, input validation,
 * credential testing, and saving.
 */

import { FormEvent, useState } from 'react';
import {
  ConnectorTestResponse,
  PostgresCredentialsSchema,
} from '../../../api/types/connectors.types';
import { ConnectorType } from '../../../domain/enums';
import { toast } from '../../../shared/ui';
import { useConnectorMutations } from './useConnectors';

interface UsePostgresConnectorPresenterOptions {
  readonly onSaved?: () => void;
}

export function usePostgresConnectorPresenter({
  onSaved,
}: UsePostgresConnectorPresenterOptions = {}) {
  const { saveMutation, testMutation } = useConnectorMutations();

  const [host, setHost] = useState('');
  const [port, setPort] = useState('5432');
  const [database, setDatabase] = useState('');
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');
  const [ssl, setSsl] = useState(false);
  const [verifyBeforeSave, setVerifyBeforeSave] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<ConnectorTestResponse | null>(null);

  const clearForm = () => {
    setHost('');
    setPort('5432');
    setDatabase('');
    setUser('');
    setPassword('');
    setSsl(false);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const parsed = PostgresCredentialsSchema.safeParse({
      host: host.trim(),
      port,
      database: database.trim(),
      user: user.trim(),
      password,
      ssl,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues.map((i) => i.message).join(' · '));
      return;
    }

    await saveMutation.mutateAsync({
      type: ConnectorType.Postgres,
      credentials: parsed.data,
      verify: verifyBeforeSave,
    });
    clearForm();
    toast.success(
      'Postgres configured',
      'Credentials were saved and cleared from the form.'
    );
    onSaved?.();
  };

  const handleTestForm = async () => {
    setValidationError(null);
    setTestResult(null);
    const parsed = PostgresCredentialsSchema.safeParse({
      host: host.trim(),
      port,
      database: database.trim(),
      user: user.trim(),
      password,
      ssl,
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues.map((i) => i.message).join(' · '));
      return;
    }
    const res = await testMutation.mutateAsync({
      type: ConnectorType.Postgres,
      credentials: parsed.data,
    });
    setTestResult(res);
  };

  const handleTestStored = async () => {
    setValidationError(null);
    setTestResult(null);
    const res = await testMutation.mutateAsync({
      type: ConnectorType.Postgres,
    });
    setTestResult(res);
  };

  return {
    host,
    setHost,
    port,
    setPort,
    database,
    setDatabase,
    user,
    setUser,
    password,
    setPassword,
    ssl,
    setSsl,
    verifyBeforeSave,
    setVerifyBeforeSave,
    validationError,
    testResult,
    handleSave,
    handleTestForm,
    handleTestStored,
    isSaving: saveMutation.isPending,
    isTesting: testMutation.isPending,
    saveError: saveMutation.error,
    testError: testMutation.error,
  };
}
