/**
 * @fileoverview Presenter hook managing Slack connector state, token validation,
 * credential testing, and saving.
 */

import { FormEvent, useState } from 'react';
import {
  ConnectorTestResponse,
  SlackCredentialsSchema,
} from '../../../api/types/connectors.types';
import { ConnectorType } from '../../../domain/enums';
import { toast } from '../../../shared/ui';
import { useConnectorMutations } from './useConnectors';

interface UseSlackConnectorPresenterOptions {
  readonly onSaved?: () => void;
}

export function useSlackConnectorPresenter({
  onSaved,
}: UseSlackConnectorPresenterOptions = {}) {
  const { saveMutation, testMutation } = useConnectorMutations();

  const [botToken, setBotToken] = useState('');
  const [signingSecret, setSigningSecret] = useState('');
  const [defaultChannel, setDefaultChannel] = useState('');
  const [teamId, setTeamId] = useState('');
  const [verifyBeforeSave, setVerifyBeforeSave] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<ConnectorTestResponse | null>(null);

  const clearForm = () => {
    setBotToken('');
    setSigningSecret('');
    setDefaultChannel('');
    setTeamId('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const parsed = SlackCredentialsSchema.safeParse({
      botToken: botToken.trim(),
      bot_token: botToken.trim(),
      signingSecret: signingSecret.trim() || undefined,
      signing_secret: signingSecret.trim() || undefined,
      default_channel: defaultChannel.trim() || undefined,
      team_id: teamId.trim() || undefined,
    });

    if (!parsed.success) {
      setValidationError(parsed.error.issues.map((i) => i.message).join(' · '));
      return;
    }

    await saveMutation.mutateAsync({
      type: ConnectorType.Slack,
      credentials: parsed.data,
      verify: verifyBeforeSave,
    });
    clearForm();
    toast.success(
      'Slack configured',
      'Credentials were saved and cleared from the form.'
    );
    onSaved?.();
  };

  const handleTestForm = async () => {
    setValidationError(null);
    setTestResult(null);
    const parsed = SlackCredentialsSchema.safeParse({
      botToken: botToken.trim(),
      bot_token: botToken.trim(),
      signingSecret: signingSecret.trim() || undefined,
      signing_secret: signingSecret.trim() || undefined,
      default_channel: defaultChannel.trim() || undefined,
      team_id: teamId.trim() || undefined,
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues.map((i) => i.message).join(' · '));
      return;
    }
    const res = await testMutation.mutateAsync({
      type: ConnectorType.Slack,
      credentials: parsed.data,
    });
    setTestResult(res);
  };

  const handleTestStored = async () => {
    setValidationError(null);
    setTestResult(null);
    const res = await testMutation.mutateAsync({
      type: ConnectorType.Slack,
    });
    setTestResult(res);
  };

  return {
    botToken,
    setBotToken,
    signingSecret,
    setSigningSecret,
    defaultChannel,
    setDefaultChannel,
    teamId,
    setTeamId,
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
